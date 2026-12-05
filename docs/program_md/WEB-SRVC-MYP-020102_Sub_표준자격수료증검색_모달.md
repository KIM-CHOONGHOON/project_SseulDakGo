# WEB-SRVC-MYP-020102 (표준 자격·수료증 및 전문 역량 검색 모달)

## 1. 화면 개요
- **화면 ID**: `WEB-SRVC-MYP-020102` (APP 대칭 ID: `APP-SRVC-MYP-020102`)
- **한글 화면명**: 표준 자격·수료증 및 전문 역량 검색 모달
- **프론트엔드 경로**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-MYP-020102/index.jsx`
- **백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020102/route.js`
- **부모 화면 연동**: `WEB-SRVC-MYP-020100` (`"항목 검색"` 버튼 클릭 시 오픈, 선택 시 부모 입력 폼 자동 바인딩)

## 2. 1:1 백엔드 API 명세 (`GET /api/srvc/myp/020102`)
- **Query**: `docType` (`ALL`|`LICENSE`|`COMPLETION`|`CAREER`), `specialtyCd` (`ALL`|`APPLIANCE`|`MOVE_IN`|`REGULAR`|`COMMON`), `keyword`
- **SQL**: `TB_COM_CODE` (`GRP_CD = 'SRVC_CERT_MASTER'`, `USE_YN = 'Y'`) `INNER JOIN TB_COM_CODE_GRP` (`USE_YN = 'Y'`), `SORT_ORD ASC, COM_NM ASC` 정렬
- **Response**: `{ success: true, screenId: 'WEB-SRVC-MYP-020102', data: { items: [...], totalCount } }`

## 3. 사용 데이터베이스 테이블
- `TB_COM_CODE_GRP`, `TB_COM_CODE` (`GRP_CD = 'SRVC_CERT_MASTER'`)
- **부모 화면 바인딩 수정 (2026-12-03)**: `setCertForm` 미정의 오류를 `WebSrvcMyp020100` 실제 상태 세터(`setDocType`, `setServiceCat`, `setKeyword`)로 수정.
