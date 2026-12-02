/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-ADMN-SYS-010200 (시공사 월정액 멤버십 상품 및 알림 정책 관리)
 * 파일 경로: SseulDakGo_Web/Admin/backend/api_WEB_ADMN_SYS_010200/route.js
 * 엔드포인트: GET / POST / PUT / DELETE /api/admn/sys/010200
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const VALID_BADGES = new Set(['NONE', 'BASIC', 'PRO', 'MASTER']);

function validateProductInput(body, isCreate = false) {
  const prdCd = String(body.prdCd || '').trim().toUpperCase();
  const prdNm = String(body.prdNm || '').trim();
  const prdDesc = String(body.prdDesc || '').trim();
  const monthlyFeeAmt = Number(body.monthlyFeeAmt ?? 0);
  const feeDiscountRate = Number(body.feeDiscountRate ?? 0);
  const maxRegionCnt = Number(body.maxRegionCnt ?? 3);
  const maxTeamCnt = Number(body.maxTeamCnt ?? 1);
  const pushDelaySec = Number(body.pushDelaySec ?? 20);
  const badgeTypeCd = String(body.badgeTypeCd || 'NONE').trim().toUpperCase();
  const sortOrd = Number(body.sortOrd ?? 1);
  const useYn = String(body.useYn || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';

  if (isCreate && !/^[A-Z0-9_]{2,20}$/.test(prdCd)) {
    return { error: '상품코드(prdCd)는 영문 대문자·숫자·언더스코어 2~20자여야 합니다.' };
  }
  if (!prdCd) return { error: '상품코드(prdCd)는 필수입니다.' };
  if (!prdNm || prdNm.length > 50) return { error: '상품명(prdNm)은 1~50자여야 합니다.' };
  if (!Number.isInteger(monthlyFeeAmt) || monthlyFeeAmt < 0) return { error: '월 회비는 0 이상의 정수여야 합니다.' };
  if (Number.isNaN(feeDiscountRate) || feeDiscountRate < 0 || feeDiscountRate > 100) {
    return { error: '정보이용료 감면율은 0.00 ~ 100.00 사이여야 합니다.' };
  }
  if (!Number.isInteger(maxRegionCnt) || maxRegionCnt < 1) return { error: '최대 권역 수는 1 이상의 정수여야 합니다.' };
  if (!Number.isInteger(maxTeamCnt) || maxTeamCnt < 1) return { error: '최대 팀 수는 1 이상의 정수여야 합니다.' };
  if (!Number.isInteger(pushDelaySec) || pushDelaySec < 0 || pushDelaySec > 300) {
    return { error: '푸시 지연 초는 0 ~ 300 사이 정수여야 합니다.' };
  }
  if (!VALID_BADGES.has(badgeTypeCd)) return { error: '유효하지 않은 뱃지 타입입니다.' };

  return {
    data: {
      prdCd,
      prdNm,
      prdDesc: prdDesc || null,
      monthlyFeeAmt,
      feeDiscountRate,
      maxRegionCnt,
      maxTeamCnt,
      pushDelaySec,
      badgeTypeCd,
      sortOrd: Number.isInteger(sortOrd) && sortOrd >= 1 ? sortOrd : 1,
      useYn,
    },
  };
}

export async function handleGetAdmnSys010200(query = {}) {
  const useYn = String(query.useYn || 'ALL').trim().toUpperCase();
  const filterYn = useYn === 'Y' || useYn === 'N' ? useYn : 'ALL';

  const policyRows = await executeQuery(
    `SELECT POLICY_VAL FROM TB_SYS_POLICY_CONFIG WHERE POLICY_KEY = 'PUSH_PRIORITY_MODE_YN'`
  );
  const pushPriorityModeYn = policyRows[0]?.POLICY_VAL === 'N' ? 'N' : 'Y';

  const products = await executeQuery(
    `SELECT P.PRD_CD AS prdCd,
            P.PRD_NM AS prdNm,
            P.PRD_DESC AS prdDesc,
            P.MONTHLY_FEE_AMT AS monthlyFeeAmt,
            CAST(P.FEE_DISCOUNT_RATE AS DOUBLE) AS feeDiscountRate,
            P.MAX_REGION_CNT AS maxRegionCnt,
            P.MAX_TEAM_CNT AS maxTeamCnt,
            P.PUSH_DELAY_SEC AS pushDelaySec,
            P.BADGE_TYPE_CD AS badgeTypeCd,
            P.SORT_ORD AS sortOrd,
            P.USE_YN AS useYn,
            P.REG_ID AS regId,
            DATE_FORMAT(P.REG_DT, '%Y.%m.%d %H:%i:%s') AS regDt,
            P.MOD_ID AS modId,
            DATE_FORMAT(P.MOD_DT, '%Y.%m.%d %H:%i:%s') AS modDt,
            COALESCE(S.activeSubCnt, 0) AS activeSubCnt
       FROM TB_SRVC_MEMBERSHIP_PRD P
       LEFT JOIN (
         SELECT PRD_CD, COUNT(*) AS activeSubCnt
           FROM TB_SRVC_MEMBERSHIP_SUB
          WHERE SUB_STAT_CD = 'ACTIVE'
          GROUP BY PRD_CD
       ) S ON P.PRD_CD = S.PRD_CD
      WHERE (? = 'ALL' OR P.USE_YN = ?)
      ORDER BY P.SORT_ORD ASC, P.MONTHLY_FEE_AMT ASC`,
    [filterYn, filterYn]
  );

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-ADMN-SYS-010200',
      data: {
        pushPriorityModeYn,
        products,
      },
    },
  };
}

export async function handlePostAdmnSys010200(body = {}) {
  const { error, data } = validateProductInput(body, true);
  if (error) return { status: 400, body: { success: false, message: error } };

  const existing = await executeQuery('SELECT PRD_CD FROM TB_SRVC_MEMBERSHIP_PRD WHERE PRD_CD = ?', [data.prdCd]);
  if (existing.length > 0) {
    return {
      status: 409,
      body: { success: false, code: 'ERR_DUPLICATE_PRD_CD', message: `이미 존재하는 상품코드(${data.prdCd})입니다.` },
    };
  }

  await executeQuery(
    `INSERT INTO TB_SRVC_MEMBERSHIP_PRD
       (PRD_CD, PRD_NM, PRD_DESC, MONTHLY_FEE_AMT, FEE_DISCOUNT_RATE, MAX_REGION_CNT, MAX_TEAM_CNT, PUSH_DELAY_SEC, BADGE_TYPE_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'ADMIN', NOW(), 'ADMIN')`,
    [
      data.prdCd,
      data.prdNm,
      data.prdDesc,
      data.monthlyFeeAmt,
      data.feeDiscountRate,
      data.maxRegionCnt,
      data.maxTeamCnt,
      data.pushDelaySec,
      data.badgeTypeCd,
      data.sortOrd,
      data.useYn,
    ]
  );

  return { status: 201, body: { success: true, message: `신규 멤버십 상품(${data.prdCd})이 등록되었습니다.` } };
}

export async function handlePutAdmnSys010200(body = {}) {
  const actionType = String(body.actionType || 'UPDATE_PRODUCT').trim();

  if (actionType === 'UPDATE_PUSH_POLICY') {
    const val = String(body.pushPriorityModeYn || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';
    await executeQuery(
      `INSERT INTO TB_SYS_POLICY_CONFIG (POLICY_KEY, POLICY_NM, POLICY_VAL, DATA_TYPE, POLICY_DESC, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID)
       VALUES ('PUSH_PRIORITY_MODE_YN', '글로벌 우선 푸시 스케줄링', ?, 'CHAR', 'ON: 유료 0초/무료 20초 지연 발송', 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN')
       ON DUPLICATE KEY UPDATE POLICY_VAL = ?, MOD_ID = 'ADMIN', MOD_DT = NOW()`,
      [val, val]
    );
    return { status: 200, body: { success: true, message: `글로벌 우선 푸시 정책이 ${val === 'Y' ? 'ON' : 'OFF'}으로 저장되었습니다.` } };
  }

  const { error, data } = validateProductInput(body, false);
  if (error) return { status: 400, body: { success: false, message: error } };

  await executeQuery(
    `UPDATE TB_SRVC_MEMBERSHIP_PRD
        SET PRD_NM = ?, PRD_DESC = ?, MONTHLY_FEE_AMT = ?, FEE_DISCOUNT_RATE = ?,
            MAX_REGION_CNT = ?, MAX_TEAM_CNT = ?, PUSH_DELAY_SEC = ?, BADGE_TYPE_CD = ?,
            SORT_ORD = ?, USE_YN = ?, MOD_ID = 'ADMIN', MOD_DT = NOW()
      WHERE PRD_CD = ?`,
    [
      data.prdNm,
      data.prdDesc,
      data.monthlyFeeAmt,
      data.feeDiscountRate,
      data.maxRegionCnt,
      data.maxTeamCnt,
      data.pushDelaySec,
      data.badgeTypeCd,
      data.sortOrd,
      data.useYn,
      data.prdCd,
    ]
  );

  return { status: 200, body: { success: true, message: `상품 정책(${data.prdCd})이 저장되었습니다.` } };
}

export async function handleDeleteAdmnSys010200(params = {}) {
  const prdCd = String(params.prdCd || '').trim().toUpperCase();
  if (!prdCd) return { status: 400, body: { success: false, message: '상품코드(prdCd)가 필요합니다.' } };
  if (prdCd === 'FREE') {
    return { status: 400, body: { success: false, message: '기본 무료(FREE) 상품은 삭제할 수 없습니다.' } };
  }

  const [subRow] = await executeQuery('SELECT COUNT(*) AS subCnt FROM TB_SRVC_MEMBERSHIP_SUB WHERE PRD_CD = ?', [prdCd]);
  if (Number(subRow?.subCnt || 0) > 0) {
    return {
      status: 409,
      body: {
        success: false,
        code: 'ERR_PRODUCT_IN_USE',
        message: '해당 상품에 가입·구독 이력이 존재하여 삭제할 수 없습니다. 판매여부(USE_YN)를 N(판매중지)으로 변경해 주세요.',
      },
    };
  }

  await executeQuery('DELETE FROM TB_SRVC_MEMBERSHIP_PRD WHERE PRD_CD = ?', [prdCd]);
  return { status: 200, body: { success: true, message: `상품(${prdCd})이 삭제되었습니다.` } };
}
