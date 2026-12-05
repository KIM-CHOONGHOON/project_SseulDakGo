# WEB-SRVC-MYP-020103 등록 자격·수료증 변경 모드 (Sub Modal)

## 1. 프로그램 기본 정보
- **화면 ID**: `WEB-SRVC-MYP-020103` (APP: `APP-SRVC-MYP-020103`)
- **화면명**: 등록 자격·수료증 변경 모드 모달
- **유형**: Sub Modal (호출 부모: `WEB-SRVC-MYP-020100`)
- **프론트엔드**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-MYP-020103/index.jsx`
- **백엔드 API**: `GET /api/srvc/myp/020103` (`SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020103/route.js`)

## 2. 주요 기능
1. **단건 상세 조회 (`GET /api/srvc/myp/020103`)**:
   - `certSeq`가 존재하는 기존 등록 항목을 열 때 `TB_SERVICE_CERT` 및 `TB_COM_CODE`(`SRVC_CERT_MASTER`)에서 상세 정보(문서구분, 전문분야, 명칭, 발급기관, 자격번호, 취득일, 심사상태, 증빙파일)를 조회한다.
   - `certSeq === null`인 신규 미저장 항목은 부모에서 전달받은 `cert` 객체로 폼을 초기화한다.
2. **정보 수정 및 반영**:
   - 문서구분, 서비스 전문분야, 자격·수료증 명칭(표준 항목 재검색 연동), 발급기관, 자격/수료 번호, 취득일자, 만료일자, 증빙서류 파일을 수정할 수 있다.
   - `변경 내용 반영` 클릭 시 부모(`WEB-SRVC-MYP-020100`)의 `certs` 목록 해당 행에 즉시 반영되며, 부모 화면에서 `[내 정보 저장]`(`PUT /api/srvc/myp/020100`) 실행 시 DB에 `UPDATE`된다.
