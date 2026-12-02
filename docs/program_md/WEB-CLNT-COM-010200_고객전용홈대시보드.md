

## 수정 이력 (2026-12-01) - WEB-CLNT-COM-010200 및 헤더 UI 개선
- **내용:**
  1. `WEB-CLNT-COM-010200` 상단 환영 섹션의 `"확정 지정가로 청소 발주하기"` 버튼 삭제.
  2. 이용자 로그인(`USER_ROLE_CD === 'C'`) 상태에서 `"쓸고딱고 전문 시공 파트너 모집"` 버튼 클릭 시 기존 모달 호출을 차단하고, 버튼 위 1줄에 `"본 버튼은 이용자가 로그아웃 했을때 선택할 수 있습니다"` 안내 문구를 2초간 출력.
  3. `WEB-CLNT-COM-010201` 헤더 우측 `[종 이모티콘 + 사용자 이름/소속 + 안심회원 + 로그아웃]`을 하나의 섹션으로 묶어 진한 파랑색 외곽선(`border-2 border-blue-800 rounded-2xl`) 적용.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - WEB-CLNT-COM-010200 Body HTML 디자인 React 변환
- **내용:** `WebClntCom010200`의 Header(`WebClntCom010201Header`)와 Footer는 유지하고, `<main>`(Body) 영역을 6열 KPI 요약 그리드, 다가오는 청소 일정(D-Day) 카드, 발주 현황 목록 및 상태/기간 필터 UI로 개편.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 헤더 메뉴 개편, 3개 상태 탭 10건 페이징 및 실제 DB 연동
- **내용:**
  - `api_WEB_CLNT_COM_010200/route.js`: 목업 시드 데이터(`SEED_ORDERS`)를 제거하고 `TB_ORDER_MSTR`, `TB_ORDER_DTL`, `TB_USER`에서 `summary`, `upcomingSchedule`, `orders`(10건 페이징) 실제 DB 조회 구현.
  - `WebClntCom010201Header`: `"우리집 청소 요청 등록하기"`, `"다가오는 청소 일정"`, `"내 진행 중인 청소 발주 현황"`으로 메뉴 변경 및 모달/스크롤 연동.
  - `WebClntCom010200`: KPI/다가오는 일정 실제 DB 바인딩, 3개 탭(`결제대기`, `확정대기`, `시공 검수 대기 건수`), 10줄 고정 높이(`min-h-[1100px]`), 우측 하단 `맨처음 / 이전페이지 / 다음페이지 / 마지막페이지 / 전체 N페이지` 페이지네이션 적용.
- **대상 파일:** `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010200/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 섹션 진파랑 외곽선 및 진행상태 탭 위치/스타일 변경
- **내용:**
  - 상단 환영, 당월 운영 지표 현황, 다가오는 청소 일정, 내 진행 중인 청소 발주 현황 4개 섹션에 진한 파랑색 외곽선(`border-2 border-blue-800 rounded-2xl`) 적용.
  - `진행상태 [결제대기] [확정대기] [시공 검수 대기 건수]` 탭 그룹을 `"내 진행 중인 청소 발주 현황"` 제목 오른쪽으로 이동하고, 제목과 동일한 글씨 크기(`text-lg font-bold`) 및 진파랑 외곽선(`border-2 border-blue-800 rounded-xl`) 적용.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 기간 필터(dateFrom/dateTo) 연동 및 프리셋 버튼 크기 변경
- **내용:**
  - `api_WEB_CLNT_COM_010200/route.js`: `dateFrom`, `dateTo` 기간 필터 조건(`DATE(M.REG_DT) BETWEEN ? AND ?`) 추가.
  - `WebClntCom010200`: `최근 1개월`, `3개월`, `6개월`, `1년` 버튼 글자 크기를 `text-lg font-bold`로 변경하고, 클릭 시 즉시 `fetchDashboard`를 호출하도록 개선.
- **대상 파일:** `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010200/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-01) - 청소요청신규(BID_OPEN) 탭 추가 및 조회기간/조회 버튼 레이아웃 개편
- **내용:**
  - `WebClntCom010200`: `"진행상태"` 탭에 `"청소요청신규"`(`BID_OPEN`)를 추가하여 4개 탭(`청소요청신규`, `결제대기`, `확정대기`, `시공 검수 대기 건수`)으로 구성.
  - `"조회기간"`, `"YYYY.MM.DD ~ YYYY.MM.DD"`, `"조회"` 버튼 글자 크기를 `text-lg font-bold`로 변경하고, `"조회"` 버튼을 `"1년"` 버튼 바로 옆 오른쪽으로 이동.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 기본 조회기간, 기본 탭(BID_OPEN) 및 탭 명칭 변경
- **내용:**
  - `WebClntCom010200`: `dateTo` 기본값을 시스템 오늘 날짜(`YYYY.MM.DD`)로 동적 설정, 기본 탭(`orderStatus`)을 `'BID_OPEN'`(`청소요청`)으로 변경, `'청소요청신규'` → `'청소요청'`, `'시공 검수 대기 건수'` → `'청소 검수 대기'`로 라벨 변경.
  - `api_WEB_CLNT_COM_010200/route.js`: 기본 `orderStatus`를 `'BID_OPEN'`으로 동기화.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`, `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010200/route.js`


## 수정 이력 (2026-12-02) - 당월 운영 지표 현황 기준년월 입력 및 조회 버튼 추가
- **내용:** `WebClntCom010200`에 `baseMonth` 상태(`YYYY/MM`)를 추가하고 `"기준년월 :"` 입력창(`text-base font-bold`)과 `"조회"` 버튼을 배치해 클릭 시 `GET /api/clnt/com/010200?baseMonth=...`로 6개 KPI를 재조회하도록 수정. 우측 `"2026년 12월 기준"` 문구 삭제.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 총 건수 배지 삭제 및 필터 바·목록 카드 파랑색 외곽선 적용
- **내용:** `WebClntCom010200`에서 `"내 진행 중인 청소 발주 현황"` 우측 `"총 N건"` 배지를 삭제하고, `"조회기간 ... [조회]"` 필터 바(`w-full`) 및 목록 각 발주 카드(`<article>`)에 파랑색 외곽선(`border-2 border-blue-800`) 적용.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 신규 발주 신청 버튼 삭제 및 진행상태 우측 배치·색상 변경
- **내용:** `WebClntCom010200`에서 `"신규 발주 신청"` 버튼을 삭제하고, `"진행상태"` 그룹을 우측 끝(`justify-between`)으로 이동. `"진행상태"` 라벨을 `text-sky-500`으로, 선택된 탭을 `bg-yellow-100 text-yellow-900 border border-yellow-300`으로 변경.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 상단 환영 섹션 우측 청소기 이미지 배치
- **내용:** `WebClntCom010200` 상단 환영 섹션을 좌·우 배치(`flex-col md:flex-row md:items-center justify-between`)로 변경하고, 우측 끝에 `/storage/sseuldakgo/logo/청소기_쓸고딱고.jpg` 이미지를 비율 유지 크기(`h-24 sm:h-28 w-auto object-contain`)로 추가.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 6개 KPI 묶음 외곽선 및 다가오는 청소 일정 3건 페이징
- **내용:**
  - `api_WEB_CLNT_COM_010200/route.js`: `upcomingPage` 기반 3건 단위 페이징 조회(`upcomingSchedules`, `upcomingPagination`) 구현.
  - `WebClntCom010200`: 6개 KPI 그리드를 `border-2 border-blue-800 rounded-2xl p-4`로 묶고, `"다가오는 청소 일정"`에서 `"일정 상세 보기"` 버튼을 삭제한 뒤 3건 출력 고정 높이(`min-h-[340px]`) 및 우측 하단 페이지네이션(`맨처음 / 이전페이지 / 다음페이지 / 마지막페이지 / 전체 N페이지`) 적용.
- **대상 파일:** `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010200/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 다가오는 청소 일정 목록 카드 파랑색 외곽선 적용
- **내용:** `WebClntCom010200`의 `"다가오는 청소 일정"` 내 각 일정 카드 및 빈 상태 박스에 파랑색 외곽선(`border-2 border-blue-800 rounded-xl`) 적용.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 다가오는 청소 일정 목록 끝 "상세조회" 버튼 추가
- **내용:** `WebClntCom010200`의 `"다가오는 청소 일정"` 각 일정 카드 우측 끝에 `"상세조회"` 버튼을 추가하고 클릭 시 해당 발주번호(`up.orderNo`) 상세 조회 안내를 호출하도록 연결.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`


## 수정 이력 (2026-12-02) - 전체 목록 페이지네이션 UI 통일 (|< < 1 2 3 4 5 > >|)
- **내용:** 공통 `PaginationBar` 컴포넌트 및 `WebClntCom010200` 인라인 페이지네이션 2곳을 모두 `|<  <  [1] 2 3 4 5  >  >|` 아이콘/기호형 스타일(최대 5페이지 단위 윈도우, 활성 페이지 `bg-[#003d9b] text-white`)로 통일.
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

## 수정 이력 (2026-12-03) - 4개 탭 `ORDER_STATUS` 매핑 정합성 수정
- **내용:**
  - `결제대기` (`CNTR_WAIT_FEE`): `M.ORDER_STATUS IN ('BID_APPLIED', 'CNTR_WAIT_FEE')`로 수정하여 3단계 시공사 청약 완료(`BID_APPLIED`) 건이 결제대기 탭에 출력되도록 보완.
  - `확정대기`: `M.ORDER_STATUS = 'CNTR_FINAL_CONFIRMED'`로 수정.
- **대상 파일:** `SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010200/route.js`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
- **KPI 카드 외곽선 변경 (2026-12-03)**: `"당월 운영 지표 현황"` 내 5개 KPI 카드(`당월 청소요청건수`, `당월 시공완료 건수`, `결제 대기`, `시공 검수 대기 건수`, `확정 용역 금액 합계`) 외곽선을 파란색(`border-2 border-[#003d9b]`)으로 변경.
- **확정 대기 카드 외곽선 변경 (2026-12-03)**: `"확정 대기"` KPI 카드 외곽선을 파란색(`border-2 border-[#003d9b]`)으로 변경.
