# 프로그램 분석 결과 명세서: WEB-SRVC-QOT-010100 (확정가 청소용역 청약 신청 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-QOT-010100` (모달) / 대칭 APP ID: `APP-SRVC-QOT-010100`
- **프론트엔드 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`WebSrvcQot010100Body`)
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_QOT_010100/route.js`

---

## 2. 수정 및 보완 내역 (1. 투입 전담 팀 선택 * 섹션)
- `GET /api/srvc/qot/010100`의 `EXTRA_MEMBER_CNT` 산출 시 `TB_SERVICE_TEAM_MEMBER` 카운트(`- 1`)와 `TB_SERVICE_STAFF` 직접 카운트(`TEAM_NO = T.TEAM_NO AND STAFF_NO <> COALESCE(T.TEAM_LEADER_STAFF_NO, '') AND USE_YN = 'Y'`) 중 큰 값(`GREATEST`)을 반환하도록 수정하여 `팀장 외 N명`이 정확히 출력되도록 개선.

---

## 3. 시공사 청약 시 중복 일정 검증 기준 (권장 구현 기준)
- **검증 대상**: `POST /api/srvc/qot/010100` 청약 신청 시 동일 팀(`ASSIGNED_TEAM_NO`)의 기존 활성 청약·계약 확정 건(`QUOTE_STATUS IN ('APPLIED', 'SELECTED')`)
- **중복 판정 조건 (타 건물 이동 시간 보호)**:
  - 동일 일자(`TB_ORDER_DTL.HOPE_CLEAN_DATE`)이면서, 희망 청소 시간(`TB_ORDER_DTL.HOPE_CLEAN_TIME`) 차이가 **앞뒤 30분 이내**(`ABS(TIMESTAMPDIFF(MINUTE, 기존_HOPE_CLEAN_TIME, 신규_HOPE_CLEAN_TIME)) <= 30`)인 경우 중복 일정으로 판정하여 청약을 차단(`MSG_ERR_QOT_00002`)합니다.
  - `HOPE_CLEAN_TIME`이 미지정(`NULL`)이거나 `'FLEXIBLE'`인 경우에는 `WORK_TIME_SLOT` (`MORNING` / `AFTERNOON`) 동일 여부로 보조 검증합니다.
- **예외 허용 조건 (동일 건물 다중 객실 청약 허용)**:
  - 동일 일자·30분 이내 조건에 해당하더라도, **동일 건물(`TB_ORDER_MSTR.BLDG_NO` 또는 `ADDR_TEXT` 일치)**에 속한 발주 건인 경우에는 중복으로 처리하지 않고 청약을 허용합니다.

---

## 4. 희망 작업 시간대(`오전/오후/시공사 직접 입력`) 출력 및 입력 기준
- **시간 출력 형식**: `오전`, `오후`, `시공사 직접 입력` 항목에 `HH:MM` 형식으로 시간을 출력합니다.
- **`시공사 직접 입력` 선택 시 입력 규칙**:
  - **시(`HH`)**: `1` ~ `12`까지 입력 가능
  - **분(`MM`)**: `00` 또는 `30`분 단위로만 입력 가능
