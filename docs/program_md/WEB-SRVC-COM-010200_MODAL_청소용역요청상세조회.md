# WEB-SRVC-COM-010200_MODAL_청소용역요청상세조회

## ① 아키텍처 개요
- **Frontend**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010200/index.jsx` (및 `WEB-CLNT-COM-010000/index.jsx` 내 `WebSrvcCom010200Modal` 연동)
- **Backend**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js` (`GET /api/srvc/com/010200?orderNo={ORDER_NO}`)
- **특징**: 타 화면과 백엔드 모듈을 공유하지 않는 1:1 독립 엔드포인트. `lib/db.js`의 `executeQuery` 사용.

## ② Before / After 대조표
| 구분 | Before | After |
| :--- | :--- | :--- |
| 요청 건 상세 조회 | 미구현 | `WEB-SRVC-COM-010200` 모달 오픈 및 전체 상세 항목 조회 |
| 백엔드 API | 미존재 | `GET /api/srvc/com/010200` 독립 엔드포인트 신설 |

## ③ UI / State 연동 명세
- `isOpen`, `orderNo`, `onClose`, `onApplyQuote`
- `detail`: `orderSummary`, `scheduleAndLocation`, `environmentInfo`, `detailItems`, `applianceItems`, `clientMemo`, `attachedPhotos`, `applyEligibility`

## ④ 백엔드 API 명세
- **Endpoint**: `GET /api/srvc/com/010200?orderNo={ORDER_NO}`
- **Validation**: `orderNo` 누락 시 `400 Bad Request` (`ERR_MISSING_ORDER_NO`)
- **Security**: 계약 체결 전 `detailAddr` `null` 마스킹 및 고객 실제 연락처 비노출

## ⑤ 연동 데이터베이스 명세
- `TB_ORDER_MSTR`, `TB_USER`, `TB_ORDER_DTL`, `TB_ORDER_APPLIANCE_ITEM`, `TB_ORDER_PHOTO`

## ⑥ 테스트 체크리스트
- [x] `GET /api/srvc/com/010200` `orderNo` 누락 시 400 반환
- [x] `GET /api/srvc/com/010200?orderNo=ORD-202611-0082` 정상 200 반환
- [x] `node scripts/build-preview.js; node --check preview/web_clnt_com_000.js` 정상 빌드

## ⑦ 유지보수 가이드
- `WEB-SRVC-COM-010000`에서 수신된 청소용역요청 목록의 건을 클릭하면 `WEB-SRVC-COM-010200` 모달이 열립니다.
