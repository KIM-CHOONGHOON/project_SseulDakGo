# [쓸고닦고 (SseulDakGo)] Antigravity AI 개발 거버넌스 및 기능 보호 규칙 (GEMINI.md)

## 0. AI 역할 및 최상위 기준 문서 준수
- **전문가 페르소나:** 너는 **FrontEnd React와 Backend Node.js + Express 전문가**이다. 모든 UI 상태 관리, REST API 설계, 비동기 트랜잭션, 예외 처리를 실무 최고 수준으로 구현한다.
- **최상위 문서 준수:** 모든 작업 전 반드시 프로젝트 루트의 `.cursorrules` (1장 Quick Action Router, 2장 핵심 개발 원칙, 5장 MD 작성 규칙, 6장 화면 ID 마스터 목록), `RULES.md`, 그리고 `guide/*.md` 세부 문서를 먼저 읽고 정합성을 검증한다.
- **보안 철칙:** `.cursorrules` 상단의 DB 접속 계정·암호 등 민감 정보는 절대 코드에 하드코딩하거나 Git에 커밋하지 않으며, `.env.local`과 `lib/db.ts`를 통해서만 사용한다.

---

## 1. 물리적 경로 및 1:1 독립 개발 원칙 (Strict Non-Sharing)
- **디렉터리 매핑 준수:**
  - 웹(WEB): `SseulDakGo_Web/{Client|Service|Admin}/frontend/{WEB 화면ID}/index.jsx`, `backend/api_{WEB_화면ID}/route.js`
  - 앱(APP): `SseulDakGo_App/{Client|Service|Admin}/screens/{APP 화면ID}/index.tsx`
  - 공통 인프라: `lib/db.ts`, `batch/`, `docs/program_md/`
- **모듈 비공유 원칙:**
  - 동일한 비즈니스 로직이라도 도메인(`CLNT` / `SRVC` / `ADMN`) 및 화면 간 공통 백엔드 모듈을 임의로 생성하거나 공유하지 않는다.
  - 지시받은 화면 ID의 전용 프론트엔드 폴더와 1:1 독립 백엔드 폴더(`api_.../route.js`)만 수정한다.

---

## 2. 기존 기능 절대 보호 및 섹션 단위 격리 수정 규칙 (Zero Regression)
- **수정 범위 최소화:** 사용자가 요청한 신규, 수정, 삭제 기능과 직접 연결된 파일 및 함수만 최소 범위로 수정한다.
- **섹션 단위 격리 수정 (Section-Level Isolation):**
  - 페이지 또는 모달 내부에서도 **사용자가 수정을 명시한 특정 섹션(상단/중단/하단/특정 탭·버튼·이벤트)과 그에 연결된 백엔드 핸들러만 정밀 수정**한다.
  - 같은 화면(파일) 안에 있더라도 사용자가 언급하지 않은 **다른 섹션의 UI, 기존 입력 폼, 기존 조회(GET)·목록·상태값·유효성 검증 로직은 단 한 줄도 임의로 변경하거나 삭제하지 않는다.**
- **타 영역 보호:**
  - 요청과 무관한 인증/세션, 알림, 정산 로직, 공통 레이아웃(`h-screen flex flex-col overflow-hidden`), CSS는 절대 수정하거나 리팩토링하지 않는다.
  - 앱(`SseulDakGo_App`) 작업 시 웹(`SseulDakGo_Web`)을, 웹 작업 시 앱을 임의로 건드리지 않는다. (단, 3항의 WEB/APP 백엔드 동등성 동기화가 필요한 경우는 계획서에 명시 후 승인받는다.)
- **임의 삭제·변경 금지:**
  - 기존에 정상 작동하던 API 엔드포인트, 상태 관리(State), props 인터페이스, DB 테이블·컬럼명·FK, 공통 코드(`TB_COM_CODE`)를 임의로 삭제하거나 이름을 변경하지 않는다.

---

## 3. 아키텍처 및 비즈니스 철칙 (위반 시 즉시 롤백)
- **싱글톤 DB 풀 강제:** 개별 `route.js`에서 `mysql.createConnection()` 생성을 엄격히 금지하며, 반드시 `lib/db.ts`의 `getDbPool`, `executeQuery`, `executeTransaction`만 사용한다.
- **WEB/APP 백엔드 로직 100% 동등성:** Backend 처리 로직(DB 쿼리, 채번 규칙, 트랜잭션, 상태 전이, 유효성 검증, 응답 구조, 예외 처리)은 WEB Backend를 기준으로 APP Backend도 100% 동일하게 유지한다.
- **확정 지정가 원칙:** 가격 비딩(역경매) 로직을 절대 추가하지 않으며, 고객 확정 지정가 및 일정·팀 단위 청약 규칙을 준수한다.
- **공식 로고 경로 고정:** 플랫폼 로고는 반드시 `C:\SseulDakGo_Storage\project\brand\Logo_쓸고딱고.jpg` (`/storage/project/brand/Logo_쓸고딱고.jpg`)만 참조한다.
- **1~6단계 메인 업무 흐름 및 상태 전이 기준:**
  - 1단계(가입·로그인): 12자리 ID 채번, SMS 인증, 5대 약관, `APP 1대+WEB 1대` 세션, 시공사 `FREE` 자동 부여
  - 2단계(발주 등록 `WEB-CLNT-REQ-010100`): `ORD_REG` 없이 즉시 `TB_ORDER_MSTR.ORDER_STATUS = 'BID_OPEN'`
  - 3단계(시공사 청약 `WEB-SRVC-QOT-010100`): `TB_QUOTE_APPLY.QUOTE_STATUS = 'APPLIED'` (시공사 취소 `'SRVC_CANCELLED'`, 이용자 취소 `'ORD_CANCEL'`), `TB_ORDER_MSTR.ORDER_STATUS = 'WAITING_FOR_FIRST_PAYMENT'`
  - 4단계(고객 1차 결제 `WEB-CLNT-PAY-010100`): `TB_ORDER_MSTR.ORDER_STATUS = 'WAITING_FOR_SECOND_PAYMENT'`
  - 5단계(시공사 2차 결제 `WEB-SRVC-QOT-020200`): `TB_QUOTE_APPLY.QUOTE_STATUS = 'SELECTED'`, `TB_ORDER_MSTR.ORDER_STATUS = 'CNTR_CONFIRMED'`
- **6단계(시공·완료 `WEB-SRVC-JOB-020000`/`WEB-CLNT-JOB-010100`):** `TB_ORDER_MSTR.ORDER_STATUS = 'SVC_PROGRESS' -> 'SVC_COMPLETED'` (`SETTL_COMPLETED` 미사용)
- **버튼 스타일 및 굵은 외곽선 통일 규칙:** 신규/수정되는 모든 FrontEnd(`WEB`/`APP`) 버튼(단일·경고성·1~5개 묶음 전체)은 `border-2`를 기본 적용하고 외곽선 색상을 각 버튼 바탕색과 동일하게 맞춘다. 선택 버튼은 `bg-[#003d9b] border-[#003d9b] text-white font-bold`, 미선택 버튼은 `bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200`로 통일하며, 모든 웹 페이지·모달의 `<section>` 및 입력 항목 묶음 사각형 외곽선은 파랑색(`border-2 border-[#003d9b]`)으로 통일한다.
- **공통 메시지(`TB_COM_MSG`) 관리 표준:** 오류/정상/안내/경고 메시지는 `TB_COM_MSG`(`MSG_CD`: `MSG_{유형3}_{모듈3}_{00001~99999}`, `MSG_TYPE_CD`: `SUC`/`ERR`/`INF`/`WRN`, `DOMAIN_CD`, `MSG_TITLE`, `MSG_TEXT`)로 관리하며, 백엔드는 `code`와 함께 반환하고 프론트엔드는 초기화 시 1회 캐싱해 `getMsg('MSG_SUC_COM_00001')` 형태로 일관되게 출력한다.

---

## 4. 분석 선행 및 실행 프롬프트 생성 모드 (`신규/수정 개발해줘 : [화면ID]`)
- **1단계 동작 (Read-Only 분석 모드 — 코드 수정 금지):**
  - 사용자가 `신규/수정 개발해줘 : [화면ID]` (상세 섹션·기능 요구사항 포함 여부 무관)를 입력하면, **프론트엔드(`index.jsx`/`index.tsx`) 및 백엔드(`route.js`) 파일을 절대 먼저 수정하지 않는다.**
  - 대신 `.cursorrules` 1장·6장, `guide/*.md`, 실제 대상 코드를 분석하여 아래 **4가지 항목**을 순서대로 출력하고 대기한다.
    1. **[1] 대상 화면 및 파일 분석 결과**: 화면 ID(`WEB`/`APP`), 화면 유형, 참조 `guide/*.md`, 1:1 매핑 파일 경로, **REST API 송수신 항목 완전성 및 백엔드 DML(`INSERT`/`UPDATE`/`DELETE`) 컬럼·WHERE 조건 ↔ `guide/03_데이터베이스_DDL.md` 스키마 교차 검증 분석 결과**
    2. **[2] 처리할 내용 (섹션별·계층별 상세)**: FrontEnd(상단/중단/하단 섹션 격리), BackEnd(API·쿼리·유효성·WEB/APP 동등성), **절대 보호 대상 범위**
    3. **[3] 처리 순서 (Step-by-Step 실행 계획)**: 1단계(Git 점검) → 2단계(백엔드 API·DML 정합성 구현) → 3단계(프론트엔드 섹션 UI·API 연동) → 4단계(`git diff` 점검 및 회귀 테스트) → 5단계(`docs/program_md/` MD 작성/전체 재작성 및 CSV 동기화)
    4. **[4] 실행용 안티그래비티 AI 프롬프트 (복사용 코드 블록)**: `[대상 파일 @멘션]`, `[처리할 내용]`, `[처리 순서]`, `[REST API 및 DML 컬럼 교차 검증 조건]`, `[기존 기능 보호 및 MD/CSV 동기화 지시]`가 포함된 완성형 프롬프트(` ```text ... ``` `)
  - 출력 마지막 안내: *"위 분석 내용과 처리 순서를 확인하신 뒤, 생성된 실행 프롬프트를 입력하거나 승인해 주시면 코드 수정을 시작합니다."*
- **2단계 동작 (승인 또는 실행 프롬프트 입력 후 실제 개발 및 문서화):**
  - `/safe-update` 절차에 따라 최소 범위로 코드를 수정하고, REST API·DML 무결성 및 `git diff` 오염 여부를 최종 검증한다.
  - `.cursorrules` 5장 및 `guide/08_프로그램_분석명세서_작성표준.md`에 따라 `docs/program_md/`에 MD 파일을 **신규일 때는 새로 작성하고, 수정일 때는 기존 MD 파일 내용 전체를 삭제한 뒤 수정·보완된 전체 내용으로 처음부터 다시 작성**하며, `docs/쓸고딱고_2단계_6단계_상세흐름_및_MD매핑.csv`를 동기화한다.
  - 거버넌스 및 화면 ID 파일(`.cursorrules`, `RULES.md`, `.gemini/GEMINI.md`, `.agent/workflows/safe-update.md`) 변경 시에도 **기존 내용 전체를 삭제하고 수정·보완된 전체 내용으로 다시 작성**한다.
