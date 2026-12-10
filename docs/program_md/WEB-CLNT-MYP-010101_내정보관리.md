# WEB-CLNT-MYP-010101 — 내 정보 관리

## 1. 개요
- **화면 ID**: `WEB-CLNT-MYP-010101`
- **화면 유형**: 모달 (`WebClntMyp010101Modal`)
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-MYP-010101/index.jsx`
- **백엔드 API**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010101/route.js` (`GET/PUT/PATCH /api/clnt/myp/010101`)

## 2. 주요 동작 및 DB 연동 (`2026-12-11` 개선)
- **목업 제거 및 실 DB 연동**: `memStore` 및 하드코딩된 목업 데이터를 전면 제거하고 `TB_USER` (`USER_NO`, `USER_NM`, `USER_TEL`, `USER_EMAIL`, `USER_TYPE`, `PROFILE_IMG_URL`)를 직접 조회(`GET`)·수정(`PUT`)합니다.
- **회원 유형 기본값**: `USER_TYPE`이 비어 있을 경우 `'sole'`(개인)이 기본 선택됩니다.
- **공통 안내 모달 연동**: `WEB-CLNT-COM-010000/index.jsx`에서 `WEB-CLNT-MYP-010101` 렌더링 시 `<WebClntCom010300Modal />`을 함께 마운트하여 `"내 정보 저장"` 클릭 시 `MSG_SUC_COM_00002` 공통 안내 모달이 정상 출력됩니다.
