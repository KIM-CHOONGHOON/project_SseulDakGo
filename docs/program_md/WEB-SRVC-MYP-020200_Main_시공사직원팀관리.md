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
