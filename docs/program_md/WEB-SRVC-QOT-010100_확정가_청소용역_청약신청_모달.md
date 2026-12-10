# 프로그램 분석 결과 명세서: WEB-SRVC-QOT-010100 (확정가 청소용역 청약 신청 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-QOT-010100` (모달) / 대칭 APP ID: `APP-SRVC-QOT-010100`
- **프론트엔드 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`WebSrvcQot010100Body`)
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`

---

## 2. 수정 및 보완 내역 (1. 투입 전담 팀 선택 * 섹션)
- `GET /api/srvc/qot/010100`의 `EXTRA_MEMBER_CNT` 산출 시 `TB_SERVICE_TEAM_MEMBER` 카운트(`- 1`)와 `TB_SERVICE_STAFF` 직접 카운트(`TEAM_NO = T.TEAM_NO AND STAFF_NO <> COALESCE(T.TEAM_LEADER_STAFF_NO, '') AND USE_YN = 'Y'`) 중 큰 값(`GREATEST`)을 반환하도록 수정하여 `팀장 외 N명`이 정확히 출력되도록 개선.
