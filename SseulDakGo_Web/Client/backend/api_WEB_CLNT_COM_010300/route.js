/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-COM-010300 (공통 안내·오류·경고 메시지 출력 모달)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010300/route.js
 * 엔드포인트: GET /api/clnt/com/010300?msgCd={MSG_CD}&msgTypeCd={MSG_TYPE_CD}
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const MSG_TYPE_LABEL = {
  SUC: '정상',
  ERR: '오류',
  INF: '안내',
  WRN: '경고',
};

export async function processWebClntCom010300Get(query = {}) {
  const msgCd = String(query.msgCd || '').trim().toUpperCase();
  const fallbackType = String(query.msgTypeCd || 'INF').trim().toUpperCase();

  if (!msgCd) {
    return {
      status: 400,
      body: {
        success: false,
        message: '조회할 메시지 코드(msgCd)가 누락되었습니다.',
      },
    };
  }

  try {
    const rows = await executeQuery(
      `SELECT MSG_CD, MSG_TYPE_CD, MSG_TITLE, MSG_TEXT
         FROM TB_COM_MSG
        WHERE MSG_CD = ?
          AND USE_YN = 'Y'
        LIMIT 1`,
      [msgCd]
    );

    if (!rows || rows.length === 0) {
      return {
        status: 404,
        body: {
          success: false,
          message: '등록된 공통 메시지를 찾을 수 없습니다.',
        },
      };
    }

    const row = rows[0];
    const typeCd = String(row.MSG_TYPE_CD || fallbackType).trim().toUpperCase();

    return {
      status: 200,
      body: {
        success: true,
        data: {
          msgCd: row.MSG_CD,
          msgTypeCd: typeCd,
          msgTypeNm: MSG_TYPE_LABEL[typeCd] || '안내',
          msgTitle: row.MSG_TITLE || MSG_TYPE_LABEL[typeCd] || '안내',
          msgText: row.MSG_TEXT || '',
        },
      },
    };
  } catch (err) {
    console.error('[WEB-CLNT-COM-010300 GET] 공통 메시지 조회 오류:', err);
    return {
      status: 500,
      body: {
        success: false,
        message: '공통 메시지 조회 중 오류가 발생했습니다.',
      },
    };
  }
}

export async function GET(req) {
  const url = new URL(req.url, 'http://localhost');
  const query = Object.fromEntries(url.searchParams.entries());
  const result = await processWebClntCom010300Get(query);
  return Response.json(result.body, { status: result.status });
}
