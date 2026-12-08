/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-COM-010200 (고객 전용 홈 대시보드)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010200/route.js
 * 엔드포인트: GET /api/clnt/com/010200
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const CAT_NAME_MAP = {
  REGULAR: '정기청소',
  MOVEOUT: '입주·이사 청소',
  MOVE_IN: '입주·이사 청소',
  APPLIANCE: '계절가전 분해케어',
};

const STATUS_NAME_MAP = {
  BID_OPEN: '청약 모집중',
  BID_APPLIED: '시공사 청약완료 (결제대기)',
  CNTR_WAIT_FEE: '1차 이용료 결제대기',
  CNTR_WAIT_SVC_FEE: '시공사 결제대기',
  SVC_PROGRESS: '최종 확정 대기',
  CNTR_FINAL_CONFIRMED: '시공 확정 (방문예정)',
  SVC_COMPLETED: '시공 검수 대기',
  SETTL_COMPLETED: '정산 완료',
  ORD_CANCEL: '발주 취소',
  BID_EXPIRED: '청약 만료',
};

export async function processWebClntCom010200(query = {}) {
  const userNo = String(query.userNo || '').trim();
  if (!userNo) {
    return {
      status: 400,
      body: { success: false, code: 'ERR_MISSING_USER_NO', message: '회원번호(userNo)가 누락되었습니다.' },
    };
  }

  const now = new Date();
  const defaultYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const baseMonthRaw = String(query.baseMonth || defaultYm).trim().replace('/', '-');
  const baseMonth = /^\d{4}-\d{2}$/.test(baseMonthRaw) ? baseMonthRaw : defaultYm;

  const orderStatus = String(query.orderStatus || 'BID_OPEN').trim();
  const dateFrom = String(query.dateFrom || '').trim().replace(/\./g, '-');
  const dateTo = String(query.dateTo || '').trim().replace(/\./g, '-');
  const pageSize = 10;
  const currentPage = Math.max(1, Number(query.page || 1) || 1);
  const offset = (currentPage - 1) * pageSize;
  const upcomingPageSize = 3;
  const upcomingPage = Math.max(1, Number(query.upcomingPage || 1) || 1);
  const upcomingOffset = (upcomingPage - 1) * upcomingPageSize;

  try {
    const userRows = await executeQuery(
      `SELECT USER_NO, USER_NM, USER_ROLE_CD, PROFILE_IMG_URL FROM TB_USER WHERE USER_NO = ? LIMIT 1`,
      [userNo]
    );
    const u = userRows?.[0] || {};

    // 1. 당월 운영 지표 현황 집계
    const sumRows = await executeQuery(
      `SELECT COUNT(1) AS totalReqCnt,
              SUM(CASE WHEN M.ORDER_STATUS IN ('SVC_COMPLETED', 'SETTL_COMPLETED') THEN 1 ELSE 0 END) AS completedCnt,
              SUM(CASE WHEN M.ORDER_STATUS IN ('BID_APPLIED', 'CNTR_WAIT_FEE') THEN 1 ELSE 0 END) AS payWaitCnt,
              SUM(CASE WHEN M.ORDER_STATUS = 'CNTR_FINAL_CONFIRMED' THEN 1 ELSE 0 END) AS confirmWaitCnt,
              SUM(CASE WHEN M.ORDER_STATUS = 'SVC_COMPLETED' THEN 1 ELSE 0 END) AS inspectWaitCnt,
              COALESCE(SUM(CASE WHEN M.ORDER_STATUS NOT IN ('ORD_CANCEL', 'BID_EXPIRED') THEN M.PROPOSED_PRICE ELSE 0 END), 0) AS totalFixedAmt
         FROM TB_ORDER_MSTR M
        WHERE M.CLIENT_USER_NO = ?
          AND DATE_FORMAT(M.REG_DT, '%Y-%m') = ?`,
      [userNo, baseMonth]
    );
    const s = sumRows?.[0] || {};
    const summary = {
      totalReqCnt: Number(s.totalReqCnt || 0),
      completedCnt: Number(s.completedCnt || 0),
      payWaitCnt: Number(s.payWaitCnt || 0),
      confirmWaitCnt: Number(s.confirmWaitCnt || 0),
      inspectWaitCnt: Number(s.inspectWaitCnt || 0),
      totalFixedAmt: Number(s.totalFixedAmt || 0),
    };

    // 2. 다가오는 청소 일정 (확정된 건 3건 단위 페이징)
    const upCntRows = await executeQuery(
      `SELECT COUNT(1) AS cnt
         FROM TB_ORDER_MSTR M
        INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
        WHERE M.CLIENT_USER_NO = ?
          AND M.ORDER_STATUS = 'CNTR_FINAL_CONFIRMED'
          AND D.HOPE_CLEAN_DATE >= CURDATE()`,
      [userNo]
    );
    const upTotalItems = Number(upCntRows?.[0]?.cnt || 0);
    const upTotalPages = Math.max(1, Math.ceil(upTotalItems / upcomingPageSize));

    const upRows = await executeQuery(
      `SELECT M.ORDER_NO,
              DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS hopeWorkDt,
              DATEDIFF(D.HOPE_CLEAN_DATE, CURDATE()) AS dDayNum,
              D.HOPE_CLEAN_TIME, D.WORK_TIME_SLOT, D.CLEAN_LARGE_CD,
              M.ADDR_TEXT,
              COALESCE(S.USER_NM, '배정 시공사') AS serviceUserNm
         FROM TB_ORDER_MSTR M
        INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
         LEFT JOIN TB_QUOTE_APPLY Q ON M.ORDER_NO = Q.ORDER_NO AND Q.APPLY_STAT_CD = 'SELECTED'
         LEFT JOIN TB_USER S ON Q.SERVICE_USER_NO = S.USER_NO
        WHERE M.CLIENT_USER_NO = ?
          AND M.ORDER_STATUS = 'CNTR_FINAL_CONFIRMED'
          AND D.HOPE_CLEAN_DATE >= CURDATE()
        ORDER BY D.HOPE_CLEAN_DATE ASC
        LIMIT ? OFFSET ?`,
      [userNo, upcomingPageSize, upcomingOffset]
    );
    const upcomingSchedules = (upRows || []).map((up) => ({
      orderNo: up.ORDER_NO,
      dDay: Number(up.dDayNum) === 0 ? 'D-Day' : `D-${up.dDayNum}`,
      hopeWorkDt: up.hopeWorkDt,
      hopeTimeNm: up.HOPE_CLEAN_TIME || up.WORK_TIME_SLOT || '',
      cleanCatNm: CAT_NAME_MAP[up.CLEAN_LARGE_CD] || '청소 용역',
      serviceUserNm: up.serviceUserNm,
      roadAddr: up.ADDR_TEXT || '-',
    }));
    const upcomingSchedule = upcomingSchedules[0] || null;
    const upcomingPagination = {
      totalItems: upTotalItems,
      currentPage: upcomingPage,
      totalPages: upTotalPages,
      pageSize: upcomingPageSize,
    };

    // 3. 내 진행 중인 청소 발주 현황 (선택 탭 기준, 최대 10건 페이징)
    const whereParts = ['M.CLIENT_USER_NO = ?'];
    const params = [userNo];
    if (orderStatus && orderStatus !== 'ALL') {
      if (orderStatus === 'CNTR_WAIT_FEE' || orderStatus === 'BID_APPLIED') {
        whereParts.push("M.ORDER_STATUS IN ('BID_APPLIED', 'CNTR_WAIT_FEE')");
      } else {
        whereParts.push('M.ORDER_STATUS = ?');
        params.push(orderStatus);
      }
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) && /^\d{4}-\d{2}-\d{2}$/.test(dateTo)) {
      whereParts.push('DATE(M.REG_DT) BETWEEN ? AND ?');
      params.push(dateFrom, dateTo);
    }
    const whereSql = whereParts.join(' AND ');

    const cntRows = await executeQuery(
      `SELECT COUNT(1) AS cnt FROM TB_ORDER_MSTR M WHERE ${whereSql}`,
      params
    );
    const totalItems = Number(cntRows?.[0]?.cnt || 0);
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const orderRows = await executeQuery(
      `SELECT M.ORDER_NO, M.ORDER_STATUS, M.PROPOSED_PRICE, M.ADDR_TEXT,
              DATE_FORMAT(M.REG_DT, '%Y-%m-%d') AS regDt,
              D.CLEAN_LARGE_CD,
              DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS hopeWorkDt,
              D.HOPE_CLEAN_TIME, D.WORK_TIME_SLOT,
              COALESCE(S.USER_NM, '') AS serviceUserNm
         FROM TB_ORDER_MSTR M
        INNER JOIN TB_ORDER_DTL D ON M.ORDER_NO = D.ORDER_NO
         LEFT JOIN TB_QUOTE_APPLY Q ON M.ORDER_NO = Q.ORDER_NO AND Q.APPLY_STAT_CD = 'SELECTED'
         LEFT JOIN TB_USER S ON Q.SERVICE_USER_NO = S.USER_NO
        WHERE ${whereSql}
        ORDER BY M.REG_DT DESC
        LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    const orders = (orderRows || []).map((r) => ({
      orderNo: r.ORDER_NO,
      orderStatus: r.ORDER_STATUS,
      statusNm: STATUS_NAME_MAP[r.ORDER_STATUS] || r.ORDER_STATUS,
      cleanCatNm: CAT_NAME_MAP[r.CLEAN_LARGE_CD] || '청소 용역',
      roadAddr: r.ADDR_TEXT || '-',
      proposedPrice: Number(r.PROPOSED_PRICE || 0),
      hopeWorkDt: r.hopeWorkDt || '-',
      hopeTimeNm: r.HOPE_CLEAN_TIME || r.WORK_TIME_SLOT || '',
      serviceUserNm: r.serviceUserNm,
      regDt: r.regDt || '',
    }));

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-CLNT-COM-010200',
        data: {
          clientProfile: {
            userNo: u.USER_NO || userNo,
            userNm: u.USER_NM || '고객',
            logoUrl: u.PROFILE_IMG_URL || null,
            PROFILE_IMG_URL: u.PROFILE_IMG_URL || null,
            roleLabel: '일반 회원 (C)',
            badgeLabel: '안심회원',
            unreadNotiCnt: 0,
          },
          summary,
          upcomingSchedule,
          upcomingSchedules,
          upcomingPagination,
          orders,
          pagination: { totalItems, currentPage, totalPages, pageSize },
        },
      },
    };
  } catch (err) {
    console.error('❌ [api_WEB_CLNT_COM_010200] DB 조회 오류:', err);
    return {
      status: 500,
      body: { success: false, code: 'ERR_DB_QUERY', message: '대시보드 데이터를 조회하는 중 오류가 발생했습니다.' },
    };
  }
}
