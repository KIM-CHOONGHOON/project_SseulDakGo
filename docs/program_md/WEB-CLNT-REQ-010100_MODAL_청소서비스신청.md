

## 수정 이력 (2026-12-01) - 정기청소 희망 작업 시간대(WORK_TIME_SLOT) 추가
- **내용:** `WEB-CLNT-REQ-010100` 정기청소(`REGULAR`) 탭에 희망 작업 시간대(`오전` / `오후` / `협의`) 선택 UI를 추가하고, `TB_ORDER_DTL.WORK_TIME_SLOT`에 저장되도록 연동.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`, `SseulDakGo_Web/Client/backend/api_WEB_CLNT_REQ_010100/route.js`


## 수정 이력 (2026-12-01) - 정기청소 시간대 순서 및 기본값 FLEXIBLE 변경
- **내용:** 정기청소 탭 `"희망 작업 시간대 *"` 버튼 순서를 `협의(FLEXIBLE)` / `오전(MORNING)` / `오후(AFTERNOON)`으로 변경하고, 기본값을 `'FLEXIBLE'`로 설정.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`, `SseulDakGo_Web/Client/backend/api_WEB_CLNT_REQ_010100/route.js`


## 수정 이력 (2026-12-01) - "협의" 라벨 → "시공사 직접 입력" 변경
- **내용:** `WEB-CLNT-REQ-010100` 정기청소 "희망 작업 시간대 *" 버튼 중 `FLEXIBLE` 라벨을 `"협의"`에서 `"시공사 직접 입력"`으로 변경.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 비회원 임시저장 후 OPEN_LOGIN_MODAL 로그인 모달 연동
- **내용:** `WebClntCom010000`에 `window.addEventListener('OPEN_LOGIN_MODAL', () => setIsLoginModalOpen(true))`를 등록하여 비회원이 `WEB-CLNT-REQ-010100` 안내 모달 확인 시 로그인 모달이 정상 열리도록 수정.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 로그인/회원가입 완료 후 임시저장 발주서 자동 재오픈
- **내용:** `onSuccessLogin` 및 `onSuccessRegister` 콜백에서 고객(`userRoleCd === 'C'`)이면서 `SSEULDAKGO_GUEST_TEMP_REQ`가 존재하는 경우 `setIsReqModalOpen(true)`를 호출해 `WEB-CLNT-REQ-010100` 모달이 자동으로 다시 열리도록 수정.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
