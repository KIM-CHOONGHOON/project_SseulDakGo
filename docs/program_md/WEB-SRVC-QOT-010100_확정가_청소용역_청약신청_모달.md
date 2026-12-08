# 프로그램 분석 결과 명세서: WEB-SRVC-QOT-010100 (확정가 청소용역 청약 신청 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-QOT-010100` (모달) / 대칭 APP ID: `APP-SRVC-QOT-010100`
- **프론트엔드 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`WebSrvcQot010100Body`)
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`

---

## 2. 수정 및 보완 내역 (1. 투입 전담 팀 선택 * 섹션)
- **오류 원인**: `S20261100002` 계정의 `TB_SERVICE_TEAM` 데이터가 0건이거나 조회 실패 시 `.catch(() => [])`로 예외가 삼켜져 팀 목록이 비어 출력됨.
- **조치 내역**:
  - `GET /api/srvc/qot/010100`에서 `TB_SERVICE_TEAM` 조회 시 명시적 `try/catch` 로깅 적용
  - 등록된 팀이 0건일 경우 `TB_USER.USER_NM`을 조회해 기본 대표자 1인 팀(`회사 대표팀`, `EXTRA_MEMBER_CNT: 0`)을 안전하게 폴백 반환

---

## 3. REST API 및 DB DML 교차 검증
- **`GET /api/srvc/qot/010100`**: `TB_SERVICE_TEAM` JOIN `TB_SERVICE_STAFF` (0건 시 `TB_USER` 폴백) → Response `data.teams` (`TEAM_NO`, `TEAM_NM`, `LEADER_NM`, `EXTRA_MEMBER_CNT`)와 프론트엔드 `1. 투입 전담 팀 선택 *` `<select>` 옵션 1:1 일치 확인
