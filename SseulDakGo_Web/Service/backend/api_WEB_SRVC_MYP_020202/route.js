/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-MYP-020202 (직원 보유 자격증·수료증 삭제 확인)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020202/route.js
 * 엔드포인트: PATCH /api/srvc/myp/020202
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

export async function processWebSrvcMyp020202Patch(body = {}) {
  const certNo = String(body.certNo || body.CERT_NO || '').trim();
  const userNo = String(body.userNo || body.USER_NO || '').trim();

  if (!certNo) {
    return {
      status: 400,
      body: {
        success: false,
        message: '삭제할 자격증/수료증 번호(certNo)가 누락되었습니다.',
      },
    };
  }

  try {
    const res = await executeQuery(
      `UPDATE TB_SERVICE_CERT
          SET USE_YN = 'Y',
              MOD_ID = ?,
              MOD_DT = CURRENT_TIMESTAMP
        WHERE CERT_NO = ?`,
      [userNo || 'SYSTEM', certNo]
    );

    return {
      status: 200,
      body: {
        success: true,
        certNo,
        affectedRows: Number(res?.affectedRows || 0),
      },
    };
  } catch (err) {
    console.error('[WEB-SRVC-MYP-020202 PATCH] 자격증/수료증 삭제 처리 오류:', err);
    return {
      status: 500,
      body: {
        success: false,
        message: '자격증/수료증 삭제 처리 중 오류가 발생했습니다.',
      },
    };
  }
}

export async function PATCH(req) {
  const body = await req.json().catch(() => ({}));
  const result = await processWebSrvcMyp020202Patch(body);
  return Response.json(result.body, { status: result.status });
}
