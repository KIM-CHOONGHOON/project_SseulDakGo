# WEB-CLNT-COM-010400 — 공통 휴대폰 본인인증 모달

## 1. 프로그램 기본 정보
- **화면 ID**: `WEB-CLNT-COM-010400`
- **화면 유형**: 공통 모달 (`WebClntCom010400Modal`)
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010400/index.jsx`
- **백엔드 API**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010400/route.js` (`POST /api/clnt/com/010400`)

## 2. 주요 기능 및 처리 흐름
1. **통신사 선택**: `SKT`, `KT`, `LG U+`, `알뜰폰` (`SKT 알뜰폰`, `KT 알뜰폰`, `LG U+ 알뜰폰`)
2. **알리고(Aligo) SMS 발송 (`action: 'sendSms'`)**:
   - `.env.local`의 `ALIGO_API_KEY`, `ALIGO_USER_ID`, `ALIGO_SENDER`, `ALIGO_API_URL`을 사용하여 실제 SMS 발송.
   - `result_code !== 1`인 경우 `MSG_ERR_ATH_00001` 및 알리고 거절 사유(`aligoData.message`) 반환.
3. **인증번호 검증 (`action: 'verifySms'`)**: 3분(`03:00`) 유효시간 및 6자리 난수 검증.
4. **약관 동의 이력 저장 (`action: 'complete'`)**:
   - `TB_TERMS_AGREE_SIGN`에 `(USER_NO, USER_ROLE_CD='C', TERMS_CD='TERMS_CARRIER_AUTH', AGREE_YN='Y', AGREE_DT=CURRENT_TIMESTAMP)` `INSERT`.
