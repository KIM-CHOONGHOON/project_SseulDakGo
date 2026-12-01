

## 수정 이력 (2026-12-02) - 이용자(C) 카카오 테스트 로그인 C20261100001 연동
- **내용:**
  - `POST /api/web/client/ath_010100`: `socialProvider === 'KAKAO'`이고 `userRoleCd === 'C'`인 경우 `TB_USER.USER_NO = 'C20261100001'` 회원을 조회해 로그인되도록 수정.
  - 프론트엔드(`WEB-CLNT-COM-010000/index.jsx`): fallback `userNo`를 `'C20261100001'`로 수정.
- **대상 파일:** `SseulDakGo_Web/Client/backend/api_WEB_CLNT_ATH_010100/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
