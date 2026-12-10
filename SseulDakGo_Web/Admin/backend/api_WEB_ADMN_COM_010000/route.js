/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-ADMN-COM-010000 (관리자 메인 대시보드 / 통합 운영 대시보드)
 * 파일 경로: SseulDakGo_Web/Admin/backend/api_WEB_ADMN_COM_010000/route.js
 * 엔드포인트: GET /api/admn/com/010000
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const CAT_NAME_MAP = {
  REGULAR: '정기청소',
  MOVEOUT: '입주·이사청소',
  MOVE_IN: '입주·이사청소',
  APPLIANCE: '계절가전 분해케어',
};

const STATUS_NAME_MAP = {
  BID_OPEN: '청약모집중',
  CNTR_WAIT_FEE: '결제대기',
  CNTR_WAIT_SVC_FEE: '시공사결제대기',
  SVC_PROGRESS: '시공진행중',
  CNTR_FINAL_CONFIRMED: '최종확정',
  SVC_COMPLETED: '시공완료',
  SETTL_COMPLETED: '정산완료',
  ORD_CANCEL: '발주취소',
  BID_EXPIRED: '청약만료',
};

export async function processWebAdmnCom010000(query = {}) {
  const period = String(query.period || '30d').trim();
  const region = String(query.region || 'ALL').trim();
  const status = String(query.status || 'ALL').trim();
  const keyword = String(query.keyword || '').trim();
  const pageSize = Math.min(50, Math.max(1, Number(query.pageSize || 5) || 5));
  const currentPage = Math.max(1, Number(query.page || 1) || 1);
  const offset = (currentPage - 1) * pageSize;

  const periodWhere =
    period === '7d'
      ? 'M.REG_DT >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
      : period === 'month'
      ? "DATE_FORMAT(M.REG_DT, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')"
      : 'M.REG_DT >= DATE_SUB(NOW(), INTERVAL 30 DAY)';

  const regionWhereParts = [];
  const regionParams = [];
  if (region && region !== 'ALL') {
    if (region === 'CAPITAL') {
      regionWhereParts.push("(M.ADDR_TEXT LIKE '서울%' OR M.ADDR_TEXT LIKE '경기%' OR M.ADDR_TEXT LIKE '인천%')");
    } else if (region === 'YEONGNAM') {
      regionWhereParts.push("(M.ADDR_TEXT LIKE '부산%' OR M.ADDR_TEXT LIKE '대구%' OR M.ADDR_TEXT LIKE '울산%' OR M.ADDR_TEXT LIKE '경상%')");
    } else if (region === 'HONAM') {
      regionWhereParts.push("(M.ADDR_TEXT LIKE '광주%' OR M.ADDR_TEXT LIKE '전라%' OR M.ADDR_TEXT LIKE '대전%' OR M.ADDR_TEXT LIKE '충청%')");
    }
  }

  try {
    // 1. 상단 4대 KPI 집계
    const kpiRows = await executeQuery(
      `SELECT COUNT(1) AS newOrderCnt,
              SUM(CASE WHEN M.ORDER_STATUS IN ('CNTR_WAIT_FEE','CNTR_WAIT_SVC_FEE','SVC_PROGRESS','CNTR_FINAL_CONFIRMED','SVC_COMPLETED','SETTL_COMPLETED') THEN 1 ELSE 0 END) AS bidApplyCnt,
              SUM(CASE WHEN M.ORDER_STATUS IN ('CNTR_FINAL_CONFIRMED','SVC_COMPLETED','SETTL_COMPLETED') THEN 1 ELSE 0 END) AS finalConfirmedCnt
         FROM TB_ORDER_MSTR M
        WHERE ${periodWhere}`,
      []
    );
    const k = kpiRows?.[0] || {};
    const newOrderCnt = Number(k.newOrderCnt || 0);
    const bidApplyCnt = Number(k.bidApplyCnt || 0);
    const finalConfirmedCnt = Number(k.finalConfirmedCnt || 0);
    const kpis = {
      newOrderCnt,
      bidApplyCnt,
      bidRate: newOrderCnt > 0 ? Number(((bidApplyCnt / newOrderCnt) * 100).toFixed(1)) : 0,
      finalConfirmedCnt,
      matchRate: newOrderCnt > 0 ? Number(((finalConfirmedCnt / newOrderCnt) * 100).toFixed(1)) : 0,
      totalFeeAmt: finalConfirmedCnt * 16500,
    };

    // 2. 지역별 등록·청약·매칭 현황
    const regRows = await executeQuery(
      `SELECT COALESCE(NULLIF(SUBSTRING_INDEX(TRIM(M.ADDR_TEXT), ' ', 2), ''), '기타') AS regionNm,
              COUNT(1) AS regCnt,
              SUM(CASE WHEN M.ORDER_STATUS IN ('CNTR_WAIT_FEE','CNTR_WAIT_SVC_FEE','SVC_PROGRESS','CNTR_FINAL_CONFIRMED','SVC_COMPLETED','SETTL_COMPLETED') THEN 1 ELSE 0 END) AS bidCnt,
              SUM(CASE WHEN M.ORDER_STATUS IN ('CNTR_FINAL_CONFIRMED','SVC_COMPLETED','SETTL_COMPLETED') THEN 1 ELSE 0 END) AS matchCnt
         FROM TB_ORDER_MSTR M
        WHERE ${periodWhere}
        GROUP BY regionNm
        ORDER BY regCnt DESC
        LIMIT 5`,
      []
    );
    const regionalStats = (regRows || []).map((r) => ({
      regionNm: r.regionNm,
      regCnt: Number(r.regCnt || 0),
      bidCnt: Number(r.bidCnt || 0),
      matchCnt: Number(r.matchCnt || 0),
    }));

    // 3. 지역별·청소 유형별 수수료 원장
    const commRows = await executeQuery(
      `SELECT COALESCE(NULLIF(SUBSTRING_INDEX(TRIM(M.ADDR_TEXT), ' ', 1), ''), '기타') AS sidoNm,
              SUM(CASE WHEN D.CLEAN_LARGE_CD = 'REGULAR' THEN 16500 ELSE 0 END) AS regularFee,
              SUM(CASE WHEN D.CLEAN_LARGE_CD IN ('MOVEOUT', 'MOVE_IN') THEN 16500 ELSE 0 END) AS moveinFee,
              SUM(CASE WHEN D.CLEAN_LARGE_CD = 'APPLIANCE' THEN 16500 ELSE 0 END) AS applianceFee,
              COUNT(1) * 16500 AS totalFee
         FROM TB_ORDER_MSTR M
        INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
        WHERE M.ORDER_STATUS IN ('CNTR_FINAL_CONFIRMED','SVC_COMPLETED','SETTL_COMPLETED')
        GROUP BY sidoNm
        ORDER BY totalFee DESC
        LIMIT 5`,
      []
    );
    const commissionLedger = (commRows || []).map((c) => ({
      sidoNm: c.sidoNm,
      regularFee: Number(c.regularFee || 0),
      moveinFee: Number(c.moveinFee || 0),
      applianceFee: Number(c.applianceFee || 0),
      totalFee: Number(c.totalFee || 0),
    }));
    const totalCommissionAmt = commissionLedger.reduce((acc, cur) => acc + cur.totalFee, 0);

    // 4. 최근 발주 및 시공사 선착순 매칭 실시간 현황 (필터 + 페이징)
    const whereParts = [periodWhere, ...regionWhereParts];
    const params = [...regionParams];
    if (status && status !== 'ALL') {
      whereParts.push('M.ORDER_STATUS = ?');
      params.push(status);
    }
    if (keyword) {
      whereParts.push('(M.ORDER_NO LIKE ? OR M.ADDR_TEXT LIKE ? OR COALESCE(S.USER_NM, \'\') LIKE ?)');
      const kw = `%${keyword}%`;
      params.push(kw, kw, kw);
    }
    const whereSql = whereParts.join(' AND ');

    const cntRows = await executeQuery(
      `SELECT COUNT(1) AS cnt
         FROM TB_ORDER_MSTR M
        INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
         LEFT JOIN TB_QUOTE_APPLY Q ON M.ORDER_NO = Q.ORDER_NO
         LEFT JOIN TB_USER S ON Q.SERVICE_USER_NO = S.USER_NO
        WHERE ${whereSql}`,
      params
    );
    const totalItems = Number(cntRows?.[0]?.cnt || 0);
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const orderRows = await executeQuery(
      `SELECT M.ORDER_NO, M.ORDER_STATUS, M.PROPOSED_PRICE, M.ADDR_TEXT,
              D.CLEAN_LARGE_CD, D.CLEAN_SUB_CD,
              COALESCE(S.USER_NM, '') AS serviceUserNm
         FROM TB_ORDER_MSTR M
        INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
         LEFT JOIN TB_QUOTE_APPLY Q ON M.ORDER_NO = Q.ORDER_NO
         LEFT JOIN TB_USER S ON Q.SERVICE_USER_NO = S.USER_NO
        WHERE ${whereSql}
        ORDER BY M.REG_DT DESC
        LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    const orders = (orderRows || []).map((o) => ({
      orderNo: o.ORDER_NO,
      orderStatus: o.ORDER_STATUS,
      statusNm: STATUS_NAME_MAP[o.ORDER_STATUS] || o.ORDER_STATUS,
      roadAddr: o.ADDR_TEXT || '-',
      subInfo: o.SELECTED_SRV_ITEMS || (o.SUPPLY_PYEONG ? `${o.SUPPLY_PYEONG}평형` : '-'),
      cleanLargeCd: o.CLEAN_LARGE_CD,
      cleanCatNm: CAT_NAME_MAP[o.CLEAN_LARGE_CD] || '청소 용역',
      proposedPrice: Number(o.PROPOSED_PRICE || 0),
      serviceUserNm: o.serviceUserNm || '미배정',
    }));

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-ADMN-COM-010000',
        data: {
          kpis,
          regionalStats,
          commissionLedger,
          totalCommissionAmt,
          orders,
          pagination: { totalItems, currentPage, totalPages, pageSize },
        },
      },
    };
  } catch (err) {
    console.error('❌ [api_WEB_ADMN_COM_010000] DB 조회 오류:', err);
    return {
      status: 500,
      body: { success: false, code: 'ERR_DB_QUERY', message: '관리자 대시보드 조회 중 오류가 발생했습니다.' },
    };
  }
}
