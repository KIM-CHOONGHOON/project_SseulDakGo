/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-MYP-020201 (표준 자격·수료증 및 전문 역량 검색 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020201/route.js
 * 엔드포인트: GET /api/srvc/myp/020201
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

export async function handleGetSrvcMyp020201(query = {}) {
  const docType = String(query.docType || 'ALL').trim().toUpperCase();
  const specialtyCd = String(query.specialtyCd || 'ALL').trim().toUpperCase();
  const keyword = String(query.keyword || '').trim();

  const items = await executeQuery(
    `SELECT C.GRP_CD AS grpCd,
            C.COM_CD AS comCd,
            C.COM_NM AS comNm,
            COALESCE(C.PARENT_COM_CD, 'COMMON') AS parentComCd,
            CASE COALESCE(C.PARENT_COM_CD, 'COMMON')
              WHEN 'APPLIANCE' THEN '가전 분해케어'
              WHEN 'MOVE_IN'   THEN '입주·이사 청소'
              WHEN 'REGULAR'   THEN '정기·상가 청소'
              ELSE '공통·방역·안전'
            END AS parentComNm,
            COALESCE(C.ATTR_VAL1, 'LICENSE') AS attrVal1,
            CASE COALESCE(C.ATTR_VAL1, 'LICENSE')
              WHEN 'LICENSE'    THEN '자격증'
              WHEN 'COMPLETION' THEN '수료증'
              WHEN 'CAREER'     THEN '경력·인증서'
              ELSE '기타서류'
            END AS docTypeNm,
            COALESCE(C.ATTR_VAL2, '') AS attrVal2,
            C.SORT_ORD AS sortOrd
       FROM TB_COM_CODE C
       INNER JOIN TB_COM_CODE_GRP G
          ON C.GRP_CD = G.GRP_CD
         AND G.USE_YN = 'Y'
      WHERE C.GRP_CD = 'SRVC_CERT_MASTER'
        AND C.USE_YN = 'Y'
        AND (? = 'ALL' OR C.ATTR_VAL1 = ?)
        AND (? = 'ALL' OR C.PARENT_COM_CD = ?)
        AND (
          ? = ''
          OR C.COM_NM LIKE CONCAT('%', ?, '%')
          OR C.ATTR_VAL2 LIKE CONCAT('%', ?, '%')
          OR C.COM_CD LIKE CONCAT('%', ?, '%')
        )
      ORDER BY C.SORT_ORD ASC, C.COM_NM ASC`,
    [docType, docType, specialtyCd, specialtyCd, keyword, keyword, keyword, keyword]
  );

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-MYP-020201',
      data: {
        items: items || [],
        totalCount: (items || []).length,
      },
    },
  };
}

export { handleGetSrvcMyp020201 as processWebSrvcMyp020201Get };
