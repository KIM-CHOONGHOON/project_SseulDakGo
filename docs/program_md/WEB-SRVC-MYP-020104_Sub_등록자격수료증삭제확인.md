# WEB-SRVC-MYP-020104 등록 자격·수료증 항목 삭제 확인 (Sub Modal)

## 1. 프로그램 기본 정보
- **화면 ID**: `WEB-SRVC-MYP-020104` (APP: `APP-SRVC-MYP-020104`)
- **화면명**: 등록 자격·수료증 항목 삭제 확인 모달
- **유형**: Sub Modal (호출 부모: `WEB-SRVC-MYP-020100`)
- **프론트엔드**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-MYP-020104/index.jsx`
- **백엔드 API**: `DELETE /api/srvc/myp/020104` (`SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020104/route.js`)

## 2. 주요 기능
1. **삭제 대상 요약 및 논리삭제 안내**:
   - 선택한 자격·수료증의 문서구분, `certSeq`, 명칭, 발급기관, 취득일을 요약 카드로 표시한다.
   - 확인 시 화면 목록에서 즉시 제거되고 `deletedCertSeqs`에 보관되며, 부모 화면의 `[내 정보 저장]` 클릭 시 `TB_SERVICE_CERT.DEL_YN = 'Y'`로 논리삭제가 확정됨을 안내한다.
2. **단건 논리삭제 API (`DELETE /api/srvc/myp/020104`)**:
   - `certSeq`, `userNo`를 검증한 뒤 `TB_SERVICE_CERT`의 해당 건을 `DEL_YN = 'Y'`로 논리삭제 처리한다.
