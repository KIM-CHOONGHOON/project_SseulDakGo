

## 수정 이력 (2026-12-01) - 청약대기 목록 일정 중복 뱃지 및 버튼 비활성화
- **내용:** `GET /api/srvc/com/010000`에서 `isScheduleConflict`, `conflictReason`을 반환하고, 프론트엔드 `"청약대기"` 탭에서 일정 중복 시 `"일정 중복"` 뱃지 표시 및 `단독 청약하기` 버튼 `disabled` 처리.
- **대상 파일:** `preview/server.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
