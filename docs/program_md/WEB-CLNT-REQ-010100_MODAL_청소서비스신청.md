# WEB-CLNT-REQ-010100 — 청소 서비스 신청 및 발주서 작성 모달

## 1. 프로그램 기본 정보
- **화면 ID**: `WEB-CLNT-REQ-010100` (모달) / 대칭 APP ID: `APP-CLNT-REQ-010100`
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-REQ-010100/index.jsx` (`WebClntReq010100Modal`)
- **호출 연결**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` 및 `scripts/build-preview.js`에서 독립 모달 `WEB-CLNT-REQ-010100/index.jsx` 직접 import·번들링 연결 완료
- **백엔드 API**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_REQ_010100/route.js` (`POST /api/clnt/req/010100`)

## 2. 사전 검증 및 공통 안내 모달 연동 흐름 (모달 오픈 시)
1. **회원 기본 정보(`내 정보`) 검증**: `GET /api/clnt/myp/010101` 조회 후 `USER_NM`, `USER_TEL`, `USER_EMAIL` 미등록 시 `MSG_INF_MYP_00003` (`"회원님의 기본 정보를 등록하세요!"`) 공통 모달 출력.
2. **청소 대상 건물(`TB_CLIENT_BUILDING`) 검증**: `GET /api/clnt/myp/010102` 조회 후 **등록 건물 0건 시 오류(`ERR`)로 판정**하여 `MSG_INF_MYP_00004` (`ERR`, `"청소 대상 건물을 등록하세요!"`) 공통 모달 출력 (1건 이상일 때만 정상 처리 및 자동 바인딩).

## 3. UI 및 기능 구조
- **상단 고정 3탭**: `정기청소` (`REGULAR`), `입주/단기임대 청소` (`MOVE_IN`), `계절 가전 청소` (`APPLIANCE`).
- **`집 (건물) 조회` 연동**: 등록된 건물 목록에서 선택 시 `bldgNo`, `roadAddress`, `detailAddress` 자동 바인딩.
- **일정 및 시간 검증**: `희망 청소일` 오늘 기준 최대 6개월 이내 제한, `오전/오후` 시간 `HH(1~12):MM(00/30)` 단위 입력.
- **저장 및 동의**: `hostAgreeYn` 필수 동의 체크 후 `POST /api/clnt/req/010100` 호출 및 `MSG_SUC_REQ_00001` 출력.
