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

---

## 수정 이력 (2026-11-30)
- **내용:**
  - 하위 백엔드 `WEB-SRVC-QOT-010101` (`GET /api/srvc/qot/010101`) 신규 구현: 로그인 시공사의 팀 목록 조회, 기본 팀 최상단 정렬, `팀장 {전체이름} 외 {N}명` 표기
  - `POST /api/srvc/qot/010100`에서 `assignedTeamNo` 미전달 시 기본 팀 `TEAM_NO` fallback 조회 후 `TB_QUOTE_APPLY.ASSIGNED_TEAM_NO` 저장
  - `WEB-SRVC-QOT-010100` 모달 `1. 투입 전담 팀 선택 *` 필수 표기 및 `DISPLAY_LABEL` 반영
- **대상 파일:**
  - `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010101/route.js`
  - `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`
  - `preview/server.js`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-30)
- **내용:** `GET /api/srvc/qot/010100`에서 `TB_ORDER_MSTR LEFT JOIN TB_ORDER_DTL` 및 `TB_SERVICE_TEAM.USER_NO` 기준으로 팀 목록·발주 요약 조회 수정, 모달 하단 4열(`청소 요청 유형`, `서비스 기본 주소(시/군/구)`, `희망 시공 시작일`, `용역비용`) 출력 반영
- **대상 파일:**
  - `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-30)
- **내용:** `GET /api/srvc/qot/010100`에서 `M.HOPE_DT`를 실제 컬럼 `DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT`로 수정
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`


## 수정 이력 (2026-12-01) - 2. 청소 시작 시간 읽기 전용 변경 및 APPEAL_MSG 저장 연동
- **내용:**
  - `GET /api/srvc/qot/010100`: `TB_ORDER_DTL.HOPE_CLEAN_TIME`, `WORK_TIME_SLOT`을 조회하여 `orderSummary.hopeTimeNm`으로 반환 (`REGULAR` 정기청소일 때는 `""` 반환).
  - `POST /api/srvc/qot/010100`: `TB_QUOTE_APPLY` INSERT 시 `START_TIME` 및 `APPEAL_MSG` 컬럼에 정상 저장되도록 보완.
  - 프론트엔드(`WebSrvcQot010100Body`, `WEB-SRVC-QOT-010100/index.jsx`): `"2. 제안 시공 시간대 *"` 선택 UI를 제거하고, 수정 불가한 `"2. 청소 시작 시간"` 읽기 전용 박스로 변경.
- **대상 파일:**
  - `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
  - `SseulDakGo_Web/Service/frontend/WEB-SRVC-QOT-010100/index.jsx`


## 수정 이력 (2026-12-01) - 트랜잭션 내 중복 청약 최종 차단(ERR_SCHEDULE_CONFLICT)
- **내용:** `POST /api/srvc/qot/010100` 트랜잭션 내부에서 입주·가전 `±30분` 및 정기청소 `기간+요일+오전/오후` 중복 검증을 실행하여 중복 시 `409 ERR_SCHEDULE_CONFLICT` 반환 및 롤백 처리.
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`


## 수정 이력 (2026-12-01) - 협의(FLEXIBLE) 건 시공사 시간대 선택 및 방식 A 중복 검증
- **내용:**
  - `GET /api/srvc/qot/010100`: `orderSummary.cleanLargeCd`, `workTimeSlot` 반환 추가.
  - `POST /api/srvc/qot/010100`: `timeSlotType` 수신 및 `TB_QUOTE_APPLY.TIME_SLOT_TYPE` 저장, `checkScheduleConflict`에서 `COALESCE(Q.TIME_SLOT_TYPE, D.WORK_TIME_SLOT)` 기준 중복 검증.
  - 프론트엔드(`WebSrvcQot010100Body`): `REGULAR + FLEXIBLE`일 때만 `오전/오후` 선택 버튼 노출, 그 외 읽기 전용.
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
