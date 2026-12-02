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

## 수정 이력 (2026-12-03) - 희망 작업 시간대 3버튼 읽기 전용 및 파란색 외곽선 통일
- **내용:** `"희망 일정 및 현장 위치"` 섹션 및 `"이용자 현장 요청사항 메모"` 섹션 외곽선을 파란색(`border-2 border-[#003d9b]`)으로 변경하고, `"희망 시공 시작일"`, `"희망 작업 시간대"`(읽기 전용 3버튼), `"현장 주차 여건"` 3개 항목을 파란색 외곽선 박스로 통합. `"서비스 기본 주소"` 박스도 파란색 외곽선 적용.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
- **라벨 크기 및 안내 문구 보완 (2026-12-03)**: `"희망 시공 시작일"`, `"희망 작업 시간대"`, `"현장 주차 여건"`, `"서비스 기본 주소"` 라벨을 `text-sm`으로 통일하고, 3개 항목 묶음 박스 하단에 `'단독 청약하기' 클릭 후 희망 작업 시간대(오전/오후)를 직접 변경하여 선택할 수 있습니다.` 붉은색 안내 문구 추가.
- **라벨 색상 변경 (2026-12-03)**: `"희망 시공 시작일"`, `"희망 작업 시간대"`, `"현장 주차 여건"`, `"서비스 기본 주소"` 라벨 색상을 `text-black`으로 변경.
