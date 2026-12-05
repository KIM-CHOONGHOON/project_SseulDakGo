/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-MYP-020103 (등록 자격·수료증 변경 모드 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020103/route.js
 * 엔드포인트: GET /api/srvc/myp/020103
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

export async function handleGetSrvcMyp020103(query = {}) {
  const certSeq = Number(query.certSeq || 0);
  if (!certSeq) {
    return {
      status: 400,
      body: {
        success: false,
        screenId: 'WEB-SRVC-MYP-020103',
        message: 'certSeq가 필요합니다.',
      },
    };
  }

  const rows = await executeQuery(
    `SELECT SC.CERT_SEQ AS certSeq,
            SC.SRVC_NO AS srvcSeq,
            COALESCE(SC.DOC_TYPE_CD, 'LICENSE') AS docType,
            COALESCE(CM.PARENT_COM_CD, 'APPLIANCE') AS serviceCat,
            COALESCE(SC.CUSTOM_CERT_NM, '') AS certNm,
            COALESCE(SC.ISSUER_NM, '') AS issueOrg,
            COALESCE(SC.CERT_MASTER_CD, '') AS certNo,
            COALESCE(SC.ISSUED_YM, '') AS acqDt,
            '' AS expDt,
            COALESCE(SC.REVIEW_STAT_CD, '심사대기') AS verifyStatus,
            COALESCE(SC.FILE_URL, '') AS fileUrl,
            COALESCE(CM.COM_NM, '') AS masterCertNm,
            COALESCE(CM.ATTR_VAL2, '') AS masterGuide
       FROM TB_SERVICE_CERT SC
       LEFT JOIN TB_COM_CODE CM
         ON CM.GRP_CD = 'SRVC_CERT_MASTER'
        AND CM.USE_YN = 'Y'
        AND (CM.COM_CD = SC.CERT_MASTER_CD OR CM.COM_NM = SC.CUSTOM_CERT_NM)
      WHERE SC.CERT_SEQ = ?
        AND SC.DEL_YN = 'N'
      LIMIT 1`,
    [certSeq]
  );

  if (!rows || rows.length === 0) {
    return {
      status: 404,
      body: {
        success: false,
        screenId: 'WEB-SRVC-MYP-020103',
        message: '해당 자격·수료증 정보를 찾을 수 없습니다.',
      },
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-MYP-020103',
      data: rows[0],
    },
  };
}
