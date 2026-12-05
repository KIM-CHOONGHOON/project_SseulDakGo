/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-MYP-020104 (등록 자격·수료증 항목 삭제 확인 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020104/route.js
 * 엔드포인트: DELETE /api/srvc/myp/020104
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

export async function handleDeleteSrvcMyp020104(payload = {}) {
  const certSeq = Number(payload.certSeq || 0);
  const userNo = String(payload.userNo || '').trim();

  if (!certSeq || !userNo) {
    return {
      status: 400,
      body: {
        success: false,
        screenId: 'WEB-SRVC-MYP-020104',
        message: 'certSeq와 userNo가 필요합니다.',
      },
    };
  }

  const rows = await executeQuery(
    `SELECT CERT_SEQ
       FROM TB_SERVICE_CERT
      WHERE CERT_SEQ = ?
        AND OWNER_NO = ?
        AND DEL_YN = 'N'
      LIMIT 1`,
    [certSeq, userNo]
  );

  if (!rows || rows.length === 0) {
    return {
      status: 404,
      body: {
        success: false,
        screenId: 'WEB-SRVC-MYP-020104',
        message: '삭제할 자격·수료증 정보를 찾을 수 없습니다.',
      },
    };
  }

  await executeQuery(
    `UPDATE TB_SERVICE_CERT
        SET DEL_YN = 'Y',
            MOD_DT = NOW(),
            MOD_ID = ?
      WHERE CERT_SEQ = ?
        AND OWNER_NO = ?`,
    [userNo, certSeq, userNo]
  );

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-MYP-020104',
      deletedCertSeq: certSeq,
      message: '자격·수료증 항목이 논리 삭제(DEL_YN = Y) 처리되었습니다.',
    },
  };
}
