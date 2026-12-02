# WEB-CLNT-COM-010001_Header_고객메인홈헤더

## ① 아키텍처 개요
- **컴포넌트 ID**: `WEB-CLNT-COM-010001` (`WebClntCom010001Header`)
- **역할**: 비회원 및 로그아웃 복귀 시 고객 메인 홈(`WEB-CLNT-COM-010000`) 상단 GNB 렌더링.

## ② Before / After 대조표
| 구분 | Before | After |
| :--- | :--- | :--- |
| Header 위치 | `WebClntCom010000` 내부 인라인 `<header>` | 독립 컴포넌트 `WebClntCom010001Header` 호출 |

## ③ UI / State 연동 명세
- Props: `userInfo`, `onLogoClick`, `onOpenReqModal`, `onScrollLiveMatching`, `onOpenAboutModal`, `onOpenLoginModal`, `onOpenSignupModal`, `onLogout`.

## ④ 백엔드 API 명세
- 없음 (순수 UI Header 컴포넌트).

## ⑤ 연동 데이터베이스 명세
- 없음.

## ⑥ 테스트 체크리스트
- [x] 비회원/로그아웃 시 `WebClntCom010001Header` 렌더링
- [x] `node scripts/build-preview.js; node --check preview/web_clnt_com_000.js` 정상 빌드

## ⑦ 유지보수 가이드
- 본문(`<main>`, `<footer>`)과 분리되어 있으므로 메뉴 수정 시 `WebClntCom010001Header`만 수정합니다.
- **2026-11-28 (Header 가로 폭 메인 히어로 배너와 동일 정렬)**: `max-w-[1440px] w-full mx-auto px-margin-mobile lg:px-margin` 컨테이너를 적용하여 히어로 배너 가로 크기에 맞춤.

---

## 수정 이력 (2026-11-29)
- **내용:**
  - `WebClntCom010001Header` (`WEB-CLNT-COM-010001`): 비로그인(게스트) 전용 헤더 분기 확인
  - `WebClntCom010201Header` (`WEB-CLNT-COM-010201`): 고객 헤더 `<nav>` 내 로고와 `청소 용역 발주` 버튼 사이에 `홈` 버튼(`onNavigate?.('WEB-CLNT-COM-010200')`) 추가
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `WEB-CLNT-COM-010000/index.jsx` 내 공통/게스트 인라인 `<header>` 제거 및 `<WebClntCom010001Header />` 컴포넌트 직접 호출로 교체
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `WebClntCom010001Header` 메뉴 구성 변경 (`홈`, `3대 청소 영역`, `4단계 이용 절차`, `실시간 발주 현황`, `쓸고 딱고 란 ?`) 및 각 섹션(`01 / CORE SERVICES`, `02 / HOW IT WORKS`, `03 / LIVE MATCHING STATUS`) 스크롤 이동 반영, 기존 우측 끝 `실시간 발주 현황` 버튼 삭제
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `WebClntCom010001Header` 메뉴 클릭 시 `3대 청소 영역`, `4단계 이용 절차`, `실시간 발주 현황` 각 섹션 박스(`<h2>`)로 고정 헤더 높이(84px) 오프셋을 적용하여 스크롤 이동하도록 수정
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `WebClntCom010001Header` 메뉴 버튼 클릭 시 `document.getElementById('section-core-services' | 'section-how-it-works' | 'section-live-matching')?.scrollIntoView({ behavior: 'smooth', block: 'start' })`로 직접 이동하도록 수정
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `WebClntCom010001Header`의 `홈` 버튼 클릭 시 `window.scrollTo` 및 `document.documentElement.scrollTo`를 함께 호출하여 최상단 이동 보완
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-29)
- **내용:** `WebClntCom010001Header`의 `홈` 버튼 클릭 시 `window.scrollTo`, `document.documentElement.scrollTop = 0`, `document.body.scrollTop = 0`으로 최상단 이동 보완
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

---

## 수정 이력 (2026-11-30)
- **내용:** `WebClntCom010001Header`, `WebClntCom010201Header` 전체 섹션 외곽선을 파란색(`border border-blue-500`)으로 통일
- **대상 파일:** `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

- **헤더 우측 캡슐 통일 (2026-12-03)**: `HeaderMemberBox` (`border-2 border-[#003d9b] rounded-full`) 적용.
