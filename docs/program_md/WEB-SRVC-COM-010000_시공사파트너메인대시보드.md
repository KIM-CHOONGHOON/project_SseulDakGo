

## 수정 이력 (2026-12-01) - 청약대기 목록 일정 중복 뱃지 및 버튼 비활성화
- **내용:** `GET /api/srvc/com/010000`에서 `isScheduleConflict`, `conflictReason`을 반환하고, 프론트엔드 `"청약대기"` 탭에서 일정 중복 시 `"일정 중복"` 뱃지 표시 및 `단독 청약하기` 버튼 `disabled` 처리.
- **대상 파일:** `preview/server.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

## 수정 이력 (2026-12-03) - 섹션 제목·부제 외곽선 상단 이동
- **내용:** `"1. 통합 시공·청약 공정 관리"` 및 `"2. 내 활동 내역"` 제목과 부제를 각 섹션 외곽선 바로 위로 이동.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
