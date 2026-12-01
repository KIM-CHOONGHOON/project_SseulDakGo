
---

## 수정 이력 (2026-12-01)
- **내용:** `WEB-SRVC-COM-010200` 모달 내 `"상세 동·호수 및 의뢰인 직통 연락처는 양방향 이용료 결제 및 청약 최종 체결 후 안전하게 공개됩니다."` 안내 문구를 붉은색 굵은체(`text-rose-600 font-bold`)로 변경
- **대상 파일:**
  - `SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010200/index.jsx`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 백엔드 SQL 조인 및 컬럼명 수정
- **내용:** `GET /api/srvc/com/010200`에서 `TB_ORDER_MSTR` 단독 조회 시 존재하지 않는 컬럼(`O.CLEAN_LARGE_CD`, `O.HOPE_DT`)으로 인해 Mock 시드 데이터가 반환되던 오류 수정. `LEFT JOIN TB_ORDER_DTL D ON O.ORDER_NO = D.ORDER_NO`를 추가하여 `D.CLEAN_LARGE_CD` 및 `DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT`를 실제 DB에서 조회하도록 보완.
- **대상 파일:**
  - `SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js`


## 수정 이력 (2026-12-01) - 현장 작업 여건 라벨 강조 스타일 적용
- **내용:** `WEB-SRVC-COM-010200` 모달의 "현장 작업 여건" 섹션 내 `"엘리베이터"`, `"주차 지원 여건"`, `"반려동물 잔여 털"` 라벨을 붉은색 굵은체(`text-rose-600 font-bold`)로 변경.
- **대상 파일:**
  - `SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010200/index.jsx`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 목업 데이터 제거 및 실제 DB 연동 / 레이아웃 개편
- **내용:**
  - `GET /api/srvc/com/010200`: 하드코딩된 목업 데이터(`hopeTimeNm`, `zipCd`, `environmentInfo`, `clientMemo`, 시드 fallback)를 모두 제거하고 `TB_ORDER_MSTR.PARKING_AVAIL_CD`, `DETAIL_REQ_NOTE`, `TB_ORDER_DTL.HOPE_CLEAN_TIME`, `WORK_TIME_SLOT`을 실제 DB에서 조회·매핑하도록 수정 (`REGULAR` 정기청소일 때는 `hopeTimeNm: ''` 반환).
  - 프론트엔드(`WebSrvcCom010200Body`, `WEB-SRVC-COM-010200/index.jsx`): "현장 작업 여건" 섹션을 삭제하고, "희망 일정 및 현장 위치" 섹션을 3열 그리드로 변경하여 "희망 시간대"를 "청소 시작 시간"으로 변경 및 오른쪽에 "현장 주차 여건" 박스를 추가.
- **대상 파일:**
  - `SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
  - `SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010200/index.jsx`


## 수정 이력 (2026-12-01) - 상세 모달 일정 중복 시 청약 신청 버튼 비활성화
- **내용:** `GET /api/srvc/com/010200`에서 `applyEligibility.canApplyQuote` / `disableReason`에 일정 중복 판정 결과를 반영하고, 프론트엔드 `이 요청건 단독 청약 신청하기` 버튼을 `disabled` 처리.
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
