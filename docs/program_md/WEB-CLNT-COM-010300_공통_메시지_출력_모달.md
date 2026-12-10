# 프로그램 분석 결과 명세서: WEB-CLNT-COM-010300 (공통 안내·오류·경고 메시지 출력 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-CLNT-COM-010300` (모달) / 대칭 APP ID: `APP-CLNT-COM-010300`
- **프론트엔드 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010300/index.jsx` (`WebClntCom010300Modal`)
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010300/route.js` (`GET /api/clnt/com/010300`)

---

## 2. REST API 및 UI 명세
- **`GET /api/clnt/com/010300?msgCd={MSG_CD}&msgTypeCd={MSG_TYPE_CD}`**:
  - `TB_COM_MSG` (`WHERE MSG_CD = ? AND USE_YN = 'Y'`) 조회 후 `MSG_TYPE_CD`별 한글 명칭(`SUC`: 정상, `ERR`: 오류, `INF`: 안내, `WRN`: 경고)과 함께 반환
- **UI 구성**:
  - `MSG_TYPE_CD`별 한글명칭 색상을 달리해 사각형 배지에 출력하고, 세로 방향 1줄 아래에 `MSG_TEXT`를 출력
