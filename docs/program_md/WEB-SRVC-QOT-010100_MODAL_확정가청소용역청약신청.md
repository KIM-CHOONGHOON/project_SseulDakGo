# WEB-SRVC-QOT-010100_MODAL_확정가청소용역청약신청

## ① 아키텍처 개요
- **Frontend**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-QOT-010100/index.jsx`
- **Backend**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js` (`GET/POST /api/srvc/qot/010100`)
- **특징**: `lib/db.js`의 `executeQuery`, `executeTransaction`만 사용하며 목업 데이터 없이 실제 입력값으로 `TB_QUOTE_APPLY` INSERT 및 `TB_ORDER_MSTR` UPDATE 처리.

## ② Before / After 대조표
| 구분 | Before | After |
| :--- | :--- | :--- |
| 청약 신청 처리 | 토스트 안내만 출력 | `WEB-SRVC-QOT-010100` 모달 호출 및 `POST /api/srvc/qot/010100` DB 트랜잭션 처리 |

## ③ UI / State 연동 명세
- `assignedTeamNo`, `planWorkTime`, `appealMsg`, `orderSummary`, `teams`

## ④ 백엔드 API 명세
- `GET /api/srvc/qot/010100?orderNo=&userNo=`: 발주 핵심 요약 및 활성 팀 목록 조회
- `POST /api/srvc/qot/010100`: `{ userNo, orderNo, assignedTeamNo, planWorkTime, appealMsg }` 수신 후 `TB_QUOTE_APPLY` INSERT + `TB_ORDER_MSTR` `ORDER_STATUS = 'BID_APPLIED'` UPDATE

## ⑤ 연동 데이터베이스 명세
- `TB_ORDER_MSTR`, `TB_SERVICE_TEAM`, `TB_SERVICE_STAFF`, `TB_QUOTE_APPLY`

## ⑥ 테스트 체크리스트
- [x] `GET /api/srvc/qot/010100` 실제 발주 조회
- [x] `POST /api/srvc/qot/010100` 트랜잭션 INSERT/UPDATE 처리

## ⑦ 유지보수 가이드
- `WEB-SRVC-COM-010000`의 `"단독 청약하기"` 또는 `WEB-SRVC-COM-010200`의 `"이 요청건 단독 청약 신청하기"` 클릭 시 호출됩니다.
- **2026-11-29 (HTML 디자인 기반 WEB-SRVC-QOT-010100 React 모달 재작성)**: 청약 정책 안내, 3열 시간대 라디오 버튼, 500자 어필 메시지 카운터, 발주 요약 바 및 토스트 피드백 포함하여 재작성.

---

## 수정 이력 (2026-11-29)
- **내용:** `WEB-SRVC-QOT-010100` 모달 크기를 `WEB-SRVC-COM-010200` 모달 크기와 동일하게 변경 (`max-w-4xl w-full max-h-[92vh]`)
- **대상 파일:**
  - `SseulDakGo_Web/Service/frontend/WEB-SRVC-QOT-010100/index.jsx`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
