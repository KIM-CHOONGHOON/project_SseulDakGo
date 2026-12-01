# WEB-SRVC-MYP-020200_Main_시공사직원팀관리

## 1. 개요
- **화면 ID:** `WEB-SRVC-MYP-020200` (`APP-SRVC-MYP-020200`)
- **화면명:** 시공사 직원/팀 관리
- **주요 기능:**
  - 시공사 직원 등록 (`STAFF_NO` 12자리: `L` + `YYYYMM` + 5자리 순번, 예: `L20261100001`) 및 논리 삭제(`DEL_YN = 'Y'`)
  - 팀 등록 (`TM` + `YYYYMM` + 5자리 순번) 및 팀장/팀원 구성
  - 공용 테이블(`TB_SERVICE_SPECIALTY`, `TB_SERVICE_CERT`) 기반 직원별 N개 전문분야 및 N개 자격·수료·경력 등록/논리삭제/재등록

## 2. 수정 이력 (2026-11-29)
- 신규 화면 및 백엔드 API(`/api/srvc/myp/020200/*`) 구현
- `TB_SERVICE_CERT` 무손실 확장(백업·DROP·재생성·복원) 및 `TB_SERVICE_TEAM`, `TB_SERVICE_STAFF`, `TB_SERVICE_TEAM_MEMBER`, `TB_SERVICE_SPECIALTY` 생성

---

## 수정 이력 (2026-11-29)
- **내용:** HTML 디자인 기반 UI 개편(KPI 4열, 상단 3열 직원 등록 폼 + 하단 풀와이드 테이블 + 인라인 상세관리 패널, 팀 만들기 탭 2열 카드) 및 백엔드 API(`/api/srvc/myp/020200/*`) 연동 완료
- **대상 파일:**
  - `preview/server.js`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `preview/server.js` 내 `/api/srvc/myp/020200*` 라우트를 실제 `TB_SERVICE_STAFF`, `TB_SERVICE_TEAM` 컬럼(`USER_NO`, `STAFF_TEL`, `STAFF_ROLE_CD`, `USE_YN`, `TEAM_LEADER_STAFF_NO`, `REG_ID`, `MOD_ID`)으로 통일
- **대상 파일:** `preview/server.js`

---

## 수정 이력 (2026-11-30)
- **내용:** `preview/server.js` 내 `/api/srvc/myp/020200*` 라우트를 SPA fallback(`index.html`) 이전으로 배치하여 JSON 정상 응답 처리
- **대상 파일:** `preview/server.js`

---

## 수정 이력 (2026-11-30)
- **내용:**
  - `주력 시공 분야`를 `정기청소`, `입주청소`, `계절가전청소` 3종으로 정리
  - `비고` 입력란 제거 및 `3. 표준 자격·수료 항목 검색 및 등록` 기능 이식 (직원 등록 시 `TB_SERVICE_CERT` 동시 저장)
  - `등록된 직원 목록 및 상세 자격 관리` 1페이지당 10명 고정 높이(`min-h-[540px]`) 및 `맨처음/이전페이지/페이지번호/다음페이지/마지막` 페이지네이션 추가
- **대상 파일:**
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
  - `preview/server.js`

---

## 수정 이력 (2026-11-30)
- **내용:** `시공사 팀 만들기` 탭에 팀 정보 수정(`PUT /api/srvc/myp/020200/team/:teamNo`) 및 상단 폼 수정 모드 전환(`editingTeamNo`) UI 구현
- **대상 파일:**
  - `preview/server.js`
  - `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-30)
- **내용:** 팀 등록/수정 완료 안내 문구(`teamSaveMsg`)를 `팀 정보 수정 완료` / `신규 팀 등록 완료` 버튼 바로 위 1줄 인라인 배너로 출력하도록 변경
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-30)
- **내용:** `WEB-SRVC-MYP-020200` 직원 목록 하단 페이지네이션을 공용 `<PaginationBar />` 컴포넌트로 교체 (`맨처음 / 이전페이지 / 페이지번호 / 다음페이지 / 마지막페이지 / 전체 N페이지`)
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-30)
- **내용:** `WebSrvcMyp020200` 최상위 `<main>`에 `overflow-y-auto` 적용하여 세로 스크롤 보장
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
