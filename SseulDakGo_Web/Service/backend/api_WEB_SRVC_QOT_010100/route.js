/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-QOT-010100 (확정가 청소용역 청약 신청 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js
 * 엔드포인트: GET /api/srvc/qot/010100, POST /api/srvc/qot/010100
 * ============================================================================
 */
import { executeQuery, executeTransaction } from '../../../../lib/db.js';

export async function handleGetSrvcQot010100(query = {}) {
  const orderNo = String(query.orderNo || '').trim();
  const serviceUserNo = String(query.userNo || '').trim();

  if (!orderNo) {
    return {
      status: 400,
      body: { success: false, code: 'ERR_MISSING_ORDER_NO', message: '발주번호(orderNo)가 필요합니다.' },
    };
  }

  const orderRows = await executeQuery(
    `SELECT M.ORDER_NO, D.CLEAN_LARGE_CD, M.ADDR_TEXT, DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT,
            D.HOPE_CLEAN_TIME, D.WORK_TIME_SLOT, M.PROPOSED_PRICE
       FROM TB_ORDER_MSTR M
       LEFT JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
      WHERE M.ORDER_NO = ?
      LIMIT 1`,
    [orderNo]
  );

  if (!orderRows || orderRows.length === 0) {
    return {
      status: 404,
      body: { success: false, code: 'ERR_ORDER_NOT_FOUND', message: '해당 발주 정보를 찾을 수 없습니다.' },
    };
  }

  const o = orderRows[0];
  const catCd = o.CLEAN_LARGE_CD || 'MOVEOUT';
  const cleanCatNm = catCd === 'REGULAR' ? '정기청소' : catCd === 'APPLIANCE' ? '계절가전 분해케어' : '입주·이사 청소';
  const shortAddr = String(o.ADDR_TEXT || '').trim().split(/\s+/).slice(0, 2).join(' ') || '-';

  let teams = [];
  if (serviceUserNo) {
    try {
      teams = await executeQuery(
        `SELECT T.TEAM_NO, T.TEAM_NM, COALESCE(S.STAFF_NM, '대표자') AS LEADER_NM,
                GREATEST(
                  0,
                  (SELECT COUNT(DISTINCT M.STAFF_NO) FROM TB_SERVICE_TEAM_MEMBER M WHERE M.TEAM_NO = T.TEAM_NO AND M.DEL_YN = 'N') - 1,
                  (SELECT COUNT(*) FROM TB_SERVICE_STAFF ST WHERE ST.TEAM_NO = T.TEAM_NO AND ST.STAFF_NO <> COALESCE(T.TEAM_LEADER_STAFF_NO, '') AND ST.USE_YN = 'Y')
                ) AS EXTRA_MEMBER_CNT
           FROM TB_SERVICE_TEAM T
           LEFT JOIN TB_SERVICE_STAFF S ON T.TEAM_LEADER_STAFF_NO = S.STAFF_NO
          WHERE T.USER_NO = ? AND T.USE_YN = 'Y'
          ORDER BY CASE WHEN T.TEAM_NM IN ('회사 대표팀', '대표팀') THEN 0 ELSE 1 END ASC, T.REG_DT ASC`,
        [serviceUserNo]
      );
    } catch (err) {
      console.error('[WEB-SRVC-QOT-010100 GET] 전담 팀 목록 조회 오류:', err);
      teams = [];
    }

    if (!teams || teams.length === 0) {
      try {
        const uRows = await executeQuery(
          `SELECT USER_NM FROM TB_USER WHERE USER_NO = ? LIMIT 1`,
          [serviceUserNo]
        );
        const leaderNm = uRows?.[0]?.USER_NM || '대표자';
        teams = [
          {
            TEAM_NO: `TEAM_DEFAULT_${serviceUserNo}`,
            TEAM_NM: '회사 대표팀',
            LEADER_NM: leaderNm,
            EXTRA_MEMBER_CNT: 0,
          },
        ];
      } catch (err) {
        console.error('[WEB-SRVC-QOT-010100 GET] 기본 대표팀 폴백 조회 오류:', err);
      }
    }
  }

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-QOT-010100',
      data: {
        orderSummary: {
          orderNo: o.ORDER_NO,
          cleanLargeCd: catCd,
          cleanCatNm,
          roadAddr: o.ADDR_TEXT || '',
          hopeWorkDt: o.HOPE_DT ? String(o.HOPE_DT).slice(0, 10) : '',
          hopeTimeNm: catCd === 'REGULAR' ? '' : (o.HOPE_CLEAN_TIME || o.WORK_TIME_SLOT || ''),
          workTimeSlot: o.WORK_TIME_SLOT || '',
          fixedServiceAmt: Number(o.PROPOSED_PRICE || 0),
        },
        teams: (teams || []).map((t) => ({
          teamNo: t.TEAM_NO,
          teamNm: t.TEAM_NM,
          leaderNm: t.LEADER_NM || '팀장',
          staffCnt: Number(t.STAFF_CNT || 1),
        })),
      },
    },
  };
}

function toMinutes(timeStr) {
  const m = String(timeStr || '').match(/(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function parseDays(daysVal) {
  if (!daysVal) return [];
  if (Array.isArray(daysVal)) return daysVal.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
  return String(daysVal).replace(/[\[\]"']/g, '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
}

/**
 * 시공사(serviceUserNo)의 기존 유효 청약 건과 신규 발주(targetOrder) 간 일정 중복 여부를 판별한다.
 */
export async function checkScheduleConflict(queryFn, serviceUserNo, targetOrder, selectedSlot = null) {
  if (!serviceUserNo || !targetOrder) return { isConflict: false, reason: null };
  const activeRows = await queryFn(
    `SELECT M.ORDER_NO, D.CLEAN_LARGE_CD, DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT,
            D.HOPE_CLEAN_TIME, D.CONTRACT_TERM_DAYS, D.CLEAN_DAYS_CONFIG,
            COALESCE(NULLIF(Q.TIME_SLOT_TYPE, ''), D.WORK_TIME_SLOT) AS EFFECTIVE_SLOT
       FROM TB_ORDER_MSTR M
      INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
      INNER JOIN TB_QUOTE_APPLY Q ON M.ORDER_NO = Q.ORDER_NO AND Q.SERVICE_USER_NO = ?
      WHERE M.ORDER_STATUS IN ('CNTR_WAIT_FEE', 'CNTR_WAIT_SVC_FEE', 'SVC_PROGRESS', 'CNTR_FINAL_CONFIRMED')
        AND M.ORDER_NO != ?`,
    [serviceUserNo, targetOrder.ORDER_NO || '']
  );

  const tCat = targetOrder.CLEAN_LARGE_CD || '';
  const tDate = targetOrder.HOPE_DT ? String(targetOrder.HOPE_DT).slice(0, 10) : '';
  const tSlot = String(selectedSlot || targetOrder.WORK_TIME_SLOT || '').toUpperCase();
  const occupiedRegularSlots = new Set();

  for (const row of activeRows || []) {
    const rCat = row.CLEAN_LARGE_CD || '';
    const rDate = row.HOPE_DT ? String(row.HOPE_DT).slice(0, 10) : '';

    if (tCat !== 'REGULAR' && rCat !== 'REGULAR') {
      if (tDate && rDate && tDate === rDate) {
        const tMin = toMinutes(targetOrder.HOPE_CLEAN_TIME);
        const rMin = toMinutes(row.HOPE_CLEAN_TIME);
        if (tMin !== null && rMin !== null && Math.abs(tMin - rMin) <= 30) {
          return { isConflict: true, reason: `기존 청약(${row.ORDER_NO})과 동일 날짜·시간대(±30분) 중복` };
        }
      }
    } else if (tCat === 'REGULAR' && rCat === 'REGULAR') {
      if (tDate && rDate) {
        const tStart = new Date(tDate).getTime();
        const tEnd = tStart + (Number(targetOrder.CONTRACT_TERM_DAYS || 30) * 86400000);
        const rStart = new Date(rDate).getTime();
        const rEnd = rStart + (Number(row.CONTRACT_TERM_DAYS || 30) * 86400000);
        if (tStart <= rEnd && rStart <= tEnd) {
          const tDays = parseDays(targetOrder.CLEAN_DAYS_CONFIG);
          const rDays = parseDays(row.CLEAN_DAYS_CONFIG);
          const hasDayOverlap = tDays.some((d) => rDays.includes(d));
          const rSlot = String(row.EFFECTIVE_SLOT || '').toUpperCase();
          if (hasDayOverlap && (rSlot === 'MORNING' || rSlot === 'AFTERNOON')) {
            if (!selectedSlot && tSlot === 'FLEXIBLE') {
              occupiedRegularSlots.add(rSlot);
            } else if (tSlot === rSlot) {
              return { isConflict: true, reason: `기존 정기청약(${row.ORDER_NO})과 기간·요일·시간대 중복` };
            }
          }
        }
      }
    }
  }
  if (!selectedSlot && tCat === 'REGULAR' && tSlot === 'FLEXIBLE' && occupiedRegularSlots.has('MORNING') && occupiedRegularSlots.has('AFTERNOON')) {
    return { isConflict: true, reason: '겹치는 기간·요일의 오전/오후 시간대가 모두 예약됨' };
  }
  return { isConflict: false, reason: null };
}

export async function handlePostSrvcQot010100(body = {}) {
  const serviceUserNo = String(body.userNo || '').trim();
  const orderNo = String(body.orderNo || '').trim();
  let assignedTeamNo = String(body.assignedTeamNo || '').trim();
  if (!assignedTeamNo && serviceUserNo) {
    const defTeams = await executeQuery(
      `SELECT TEAM_NO FROM TB_SERVICE_TEAM WHERE USER_NO = ? AND USE_YN = 'Y' ORDER BY CASE WHEN TEAM_NM IN ('회사 대표팀', '대표팀') THEN 0 ELSE 1 END ASC, REG_DT ASC LIMIT 1`,
      [serviceUserNo]
    );
    assignedTeamNo = defTeams?.[0]?.TEAM_NO || '';
  }
  const timeSlotType = String(body.timeSlotType || '').trim().toUpperCase();
  const startTime = String(body.startTime || body.planWorkTime || '').trim();
  const appealMsg = String(body.appealMsg || '').trim();

  if (!serviceUserNo || !orderNo) {
    return {
      status: 400,
      body: {
        success: false,
        code: 'ERR_MISSING_PARAMS',
        message: '필수 입력 항목(회원번호, 발주번호)이 누락되었습니다.',
      },
    };
  }

  let conflictErr = null;
  let finalTimeSlotType = String(timeSlotType || 'MORNING');
  await executeTransaction(async (conn) => {
    const [targetRows] = await conn.execute(
      `SELECT M.ORDER_NO, M.ORDER_STATUS, D.ORDER_DTL_NO, D.CLEAN_LARGE_CD, DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT,
              D.HOPE_CLEAN_TIME, D.CONTRACT_TERM_DAYS, D.CLEAN_DAYS_CONFIG, D.WORK_TIME_SLOT
         FROM TB_ORDER_MSTR M
         LEFT JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
        WHERE M.ORDER_NO = ? LIMIT 1 FOR UPDATE`,
      [orderNo]
    );
    if (!targetRows || targetRows.length === 0) {
      conflictErr = {
        status: 404,
        body: { success: false, code: 'ERR_ORDER_NOT_FOUND', message: '발주 정보를 찾을 수 없습니다.' },
      };
      return;
    }
    if (targetRows[0].ORDER_STATUS !== 'BID_OPEN') {
      conflictErr = {
        status: 409,
        body: { success: false, code: 'ERR_ALREADY_BIDDED', message: '이미 청약 등록된 정보 입니다.' },
      };
      return;
    }

    const [existingQuotes] = await conn.execute(
      `SELECT COUNT(*) AS cnt FROM TB_QUOTE_APPLY WHERE ORDER_NO = ? AND APPLY_STAT_CD != 'CANCELLED'`,
      [orderNo]
    );
    if (Number(existingQuotes?.[0]?.cnt || 0) > 0) {
      conflictErr = {
        status: 409,
        body: { success: false, code: 'ERR_ALREADY_BIDDED', message: '이미 청약 등록된 정보 입니다.' },
      };
      return;
    }

    if (targetRows && targetRows.length > 0) {
      const conflict = await checkScheduleConflict(
        async (sql, params) => {
          const [r] = await conn.execute(sql, params);
          return r;
        },
        serviceUserNo,
        targetRows[0],
        timeSlotType || null
      );
      if (conflict.isConflict) {
        conflictErr = {
          status: 409,
          body: {
            success: false,
            code: 'ERR_SCHEDULE_CONFLICT',
            message: '기존 청약 일정과 중복되어 신청할 수 없습니다.',
          },
        };
        return;
      }
    }

    let resolvedTimeSlotType = String(timeSlotType || '').trim().toUpperCase();
    if (!resolvedTimeSlotType || resolvedTimeSlotType === 'FLEXIBLE') {
      const workSlot = String(targetRows[0].WORK_TIME_SLOT || '').trim().toUpperCase();
      if (workSlot && workSlot !== 'FLEXIBLE') {
        resolvedTimeSlotType = workSlot;
      } else {
        const refTime = String(startTime || targetRows[0].HOPE_CLEAN_TIME || '').trim();
        const hourMatch = refTime.match(/^(\d{1,2})/);
        const hour = hourMatch ? Number(hourMatch[1]) : 9;
        resolvedTimeSlotType = hour >= 12 ? 'AFTERNOON' : 'MORNING';
      }
    }
    finalTimeSlotType = resolvedTimeSlotType;

    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const randSeq = String(Math.floor(100000 + Math.random() * 900000));
    const applyNo = `QOT${ymd}${randSeq}`;

    const proposedDate = targetRows[0].HOPE_DT || ymd.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
    const resolvedStartTime =
      String(startTime || targetRows[0].HOPE_CLEAN_TIME || '').trim() ||
      (resolvedTimeSlotType === 'AFTERNOON' ? '14:00:00' : '09:00:00');
    const resolvedAppealMsg = String(appealMsg || '');

    await conn.execute(
      `INSERT INTO TB_QUOTE_APPLY
         (APPLY_NO, ORDER_NO, ORDER_DTL_NO, SERVICE_USER_NO, ASSIGNED_TEAM_NO, PROPOSED_DATE, TIME_SLOT_TYPE, START_TIME, WORK_HOURS, APPEAL_MSG, APPLY_STAT_CD, REG_DT, REG_ID, MOD_DT, MOD_ID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 3, ?, 'APPLIED', NOW(), ?, NOW(), ?)`,
      [applyNo, orderNo, targetRows[0].ORDER_DTL_NO || 1, serviceUserNo, assignedTeamNo || null, proposedDate, resolvedTimeSlotType, resolvedStartTime, resolvedAppealMsg, serviceUserNo, serviceUserNo]
    );

    const [updRes] = await conn.execute(
      `UPDATE TB_ORDER_MSTR
          SET ORDER_STATUS = 'BID_APPLIED', MOD_DT = NOW()
        WHERE ORDER_NO = ? AND ORDER_STATUS = 'BID_OPEN'`,
      [orderNo]
    );
    if (!updRes || updRes.affectedRows === 0) {
      throw new Error('ERR_ALREADY_BIDDED');
    }
  }).catch((err) => {
    if (err?.message === 'ERR_ALREADY_BIDDED') {
      conflictErr = {
        status: 409,
        body: { success: false, code: 'ERR_ALREADY_BIDDED', message: '이미 청약 등록된 정보 입니다.' },
      };
      return;
    }
    throw err;
  });

  if (conflictErr) return conflictErr;

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-QOT-010100',
      message: '청약 신청이 정상 접수되었습니다.',
      data: { orderNo, serviceUserNo, assignedTeamNo, planWorkTime: finalTimeSlotType, quoteStatCd: 'APPLIED' },
    },
  };
}

export async function processWebSrvcQot010100(body = {}, query = {}, method = 'POST') {
  if (String(method).toUpperCase() === 'GET') {
    const res = await handleGetSrvcQot010100(query);
    return { status: res.status, ...res.body };
  }
  const res = await handlePostSrvcQot010100(body);
  return { status: res.status, ...res.body };
}
