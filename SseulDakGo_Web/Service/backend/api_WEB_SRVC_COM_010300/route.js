/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-COM-010300 (시공사 청소 요청 푸시 알림 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010300/route.js
 * 엔드포인트:
 *   - GET   /api/srvc/com/010300?userNo={USER_NO}  (미확인 푸시 목록 & 건수 조회)
 *   - PATCH /api/srvc/com/010300                   (청약하기 클릭 시 읽음/제외 처리)
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const CLEAN_TYPE_LABEL = {
  REGULAR: '정기청소',
  MOVE_IN: '입주청소',
  APPLIANCE: '계절가전',
};

function extractSigungu(addrText = '') {
  const parts = String(addrText || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '-';
  if (parts.length >= 3 && /시$/.test(parts[1]) && /구$/.test(parts[2])) {
    return `${parts[0]} ${parts[1]} ${parts[2]}`;
  }
  return parts.slice(0, 2).join(' ');
}

function formatTimeSlot(slot = '') {
  const upper = String(slot || '').trim().toUpperCase();
  if (upper === 'PM' || upper === 'AFTERNOON' || upper === '오후') return '오후';
  return '오전';
}

export async function processWebSrvcCom010300Get(query = {}) {
  const userNo = String(query.userNo || 'S20261000001').trim();

  try {
    const rows = await executeQuery(
      `SELECT N.NOTI_ID AS NOTI_SEQ,
              SUBSTRING_INDEX(N.TARGET_URL, 'orderNo=', -1) AS ORDER_NO,
              D.CLEAN_LARGE_CD,
              O.PROPOSED_PRICE,
              DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT,
              D.WORK_TIME_SLOT,
              O.ADDR_TEXT
         FROM TB_USER_NOTIFICATION N
         LEFT JOIN TB_ORDER_MSTR O ON O.ORDER_NO = SUBSTRING_INDEX(N.TARGET_URL, 'orderNo=', -1)
         LEFT JOIN TB_ORDER_DTL D ON O.ORDER_NO = D.ORDER_NO
        WHERE N.USER_NO = ?
          AND N.NOTI_TYPE IN ('NEW_ORDER', 'ORDER')
          AND N.IS_READ = 'N'
        ORDER BY N.REG_DT DESC, N.NOTI_ID DESC`,
      [userNo]
    );

    const items = (rows || []).map((r) => ({
      notiSeq: r.NOTI_SEQ,
      orderNo: r.ORDER_NO || '',
      cleanTypeCd: r.CLEAN_LARGE_CD || 'REGULAR',
      cleanTypeNm: CLEAN_TYPE_LABEL[r.CLEAN_LARGE_CD] || '정기청소',
      totalOrderAmt: Number(r.PROPOSED_PRICE || 0),
      hopeWorkDt: r.HOPE_DT || '-',
      hopeTimeNm: formatTimeSlot(r.WORK_TIME_SLOT),
      regionAddr: extractSigungu(r.ADDR_TEXT),
    }));

    return {
      status: 200,
      body: {
        success: true,
        unreadCount: items.length,
        items,
      },
    };
  } catch (err) {
    console.error('[WEB-SRVC-COM-010300 GET] 푸시 알림 조회 오류:', err);
    return {
      status: 500,
      body: {
        success: false,
        code: 'ERR_DB_QUERY',
        message: '청소 요청 푸시 알림 목록을 조회하지 못했습니다.',
      },
    };
  }
}

export async function processWebSrvcCom010300Patch(body = {}) {
  const notiSeq = String(body.notiSeq || '').trim();
  const userNo = String(body.userNo || 'S20261000001').trim();

  if (!notiSeq) {
    return {
      status: 400,
      body: {
        success: false,
        code: 'ERR_MISSING_NOTI_SEQ',
        message: '처리할 알림 일련번호(notiSeq)가 누락되었습니다.',
      },
    };
  }

  try {
    const updateRes = await executeQuery(
      `UPDATE TB_USER_NOTIFICATION
          SET IS_READ = 'Y',
              READ_DT = CURRENT_TIMESTAMP
        WHERE NOTI_ID = ?
          AND USER_NO = ?`,
      [notiSeq, userNo]
    );

    const cntRows = await executeQuery(
      `SELECT COUNT(*) AS CNT
         FROM TB_USER_NOTIFICATION
        WHERE USER_NO = ?
          AND NOTI_TYPE IN ('NEW_ORDER', 'ORDER')
          AND IS_READ = 'N'`,
      [userNo]
    );

    const unreadCount = Number(cntRows?.[0]?.CNT || 0);

    return {
      status: 200,
      body: {
        success: true,
        notiSeq,
        affectedRows: Number(updateRes?.affectedRows || 0),
        unreadCount,
      },
    };
  } catch (err) {
    console.error('[WEB-SRVC-COM-010300 PATCH] 푸시 알림 제외 처리 오류:', err);
    return {
      status: 500,
      body: {
        success: false,
        code: 'ERR_DB_UPDATE',
        message: '청소 요청 푸시 알림 제외 처리 중 오류가 발생했습니다.',
      },
    };
  }
}

export async function GET(req) {
  const url = new URL(req.url, 'http://localhost');
  const query = Object.fromEntries(url.searchParams.entries());
  const result = await processWebSrvcCom010300Get(query);
  return Response.json(result.body, { status: result.status });
}

export async function PATCH(req) {
  const body = await req.json().catch(() => ({}));
  const result = await processWebSrvcCom010300Patch(body);
  return Response.json(result.body, { status: result.status });
}
