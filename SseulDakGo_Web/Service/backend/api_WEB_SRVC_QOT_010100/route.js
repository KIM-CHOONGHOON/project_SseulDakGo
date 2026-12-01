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
    teams = await executeQuery(
      `SELECT T.TEAM_NO, T.TEAM_NM, COALESCE(S.STAFF_NM, '대표자') AS LEADER_NM,
              GREATEST(0, (SELECT COUNT(DISTINCT M.STAFF_NO) FROM TB_SERVICE_TEAM_MEMBER M WHERE M.TEAM_NO = T.TEAM_NO AND M.DEL_YN = 'N') - 1) AS EXTRA_MEMBER_CNT
         FROM TB_SERVICE_TEAM T
         LEFT JOIN TB_SERVICE_STAFF S ON T.TEAM_LEADER_STAFF_NO = S.STAFF_NO
        WHERE T.USER_NO = ? AND T.USE_YN = 'Y'
        ORDER BY CASE WHEN T.TEAM_NM IN ('회사 대표팀', '대표팀') THEN 0 ELSE 1 END ASC, T.REG_DT ASC`,
      [serviceUserNo]
    ).catch(() => []);
  }

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-QOT-010100',
      data: {
        orderSummary: {
          orderNo: o.ORDER_NO,
          cleanCatNm,
          roadAddr: o.ADDR_TEXT || '',
          hopeWorkDt: o.HOPE_DT ? String(o.HOPE_DT).slice(0, 10) : '',
          hopeTimeNm: catCd === 'REGULAR' ? '' : (o.HOPE_CLEAN_TIME || o.WORK_TIME_SLOT || ''),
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

  await executeTransaction(async (conn) => {
    await conn.execute(
      `INSERT INTO TB_QUOTE_APPLY
         (ORDER_NO, SERVICE_USER_NO, ASSIGNED_TEAM_NO, START_TIME, APPEAL_MSG, APPLY_STAT_CD, REG_DT)
       VALUES (?, ?, ?, ?, ?, 'APPLIED', NOW())`,
      [orderNo, serviceUserNo, assignedTeamNo || null, startTime || null, appealMsg]
    );

    await conn.execute(
      `UPDATE TB_ORDER_MSTR
          SET ORDER_STATUS = 'BID_APPLIED', MOD_DT = NOW()
        WHERE ORDER_NO = ? AND ORDER_STATUS = 'BID_OPEN'`,
      [orderNo]
    );
  });

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-QOT-010100',
      message: '청약 신청이 정상 접수되었습니다.',
      data: { orderNo, serviceUserNo, assignedTeamNo, planWorkTime, quoteStatCd: 'APPLIED' },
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
