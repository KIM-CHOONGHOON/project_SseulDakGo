# 쓸고닦고 (SseulDakGo) 개발 표준 및 거버넌스 규칙 (RULES.md)

> 본 문서는 프로젝트 루트의 `.cursorrules`(최종 정리일: `2026-12-02`)를 기준으로 현행화된 **SseulDakGo 개발 표준 요약서**입니다.  
> AI 에이전트는 **FrontEnd React 및 Backend Node.js + Express 전문가**로서 본 규칙과 `.cursorrules`, `guide/*.md`를 엄격히 준수하여 개발합니다.

---

## 1. 기술 스택 및 물리적 디렉터리 구조

- **AI 페르소나 및 전문 영역**: **FrontEnd React** 및 **Backend Node.js + Express** 전문가 수준으로 아키텍처, 비동기 처리, 예외 핸들링, 보안을 구현합니다.
- **Full-Stack React**: 웹(`SseulDakGo_Web`)과 앱(`SseulDakGo_App`) 프론트엔드 및 REST API 기반 백엔드 Routes(`route.js`)로 작성합니다.
- **Database**: MySQL / MariaDB (`CHARSET=utf8mb4`, `COLLATE=utf8mb4_0900_ai_ci`, 타임존 `+09:00 KST`)
  - DB 접속 정보 등 민감 정보는 `.env.local` 및 `lib/db.ts`를 통해서만 관리하며, 코드나 Git에 하드코딩하지 않습니다.
- **물리적 분리**:
  - 웹: `SseulDakGo_Web/{Client|Service|Admin}/frontend/{WEB 화면ID}/index.jsx`, `backend/api_{WEB_화면ID}/route.js`
  - 앱: `SseulDakGo_App/{Client|Service|Admin}/screens/{APP 화면ID}/index.tsx`
  - 공통 인프라: `lib/db.ts` (단일 DB 커넥션 풀), `batch/` (정기결제·지연 푸시 워커), `docs/program_md/` (프로그램 분석 명세서)

---

## 2. 플랫폼 핵심 개발 원칙 (절대 위반 불가 철칙)

1. **확정 지정가 발주 및 가격 비딩(역경매) 전면 배제**
   - 고객이 확정 용역 대금을 직접 결정하며, 시공사(용역)는 금액을 깎거나 입찰할 수 없고 **시공 일정·투입 팀·인원·장비/전문성**으로만 청약 경쟁합니다.
2. **엄격한 독립 엔드포인트 및 모듈 비공유 원칙 (Strict Non-Sharing)**
   - 동일한 비즈니스 로직이라도 도메인(고객 `CLNT` / 시공사 `SRVC` / 관리자 `ADMN`) 및 화면 간 공통 백엔드 모듈 공유를 전면 금지합니다.
   - 각 화면 ID별로 전용 프론트엔드 폴더와 1:1 독립 백엔드 폴더(`api_.../route.js`)를 유지합니다.
3. **싱글톤 데이터베이스 커넥션 풀 강제**
   - 개별 백엔드 `route.js`에서 `mysql.createConnection()` 생성을 엄격히 금지하며, 반드시 `lib/db.ts`의 `getDbPool`, `executeQuery`, `executeTransaction`만 사용합니다.
4. **공식 브랜드 로고 경로 고정**
   - 플랫폼 공식 로고는 반드시 `C:\SseulDakGo_Storage\project\brand\Logo_쓸고딱고.jpg` (`/storage/project/brand/Logo_쓸고딱고.jpg`)만 참조합니다.
   - 시공사 개별 프로필 대표 로고(`C:\SseulDakGo_Storage\project\partner_logo\{YYYYMM}\{USER_NO}\`)와는 엄격히 분리합니다.
5. **WEB / APP 백엔드 로직 100% 동등성**
   - WEB과 APP의 UI/UX는 디바이스에 맞게 다를 수 있으나, Backend 처리 로직(DB 쿼리, 채번 규칙, 트랜잭션, 상태 전이, 유효성 검증, 응답 구조, 예외 처리)은 WEB Backend를 기준으로 100% 동일하게 유지합니다.
6. **WEB 공통 레이아웃 고정 프레임**
   - 모든 WEB 화면 최외곽 뷰포트는 `h-screen flex flex-col overflow-hidden` 구조로 고정하고, 가운데 Body(`flex-1 overflow-y-auto`)만 스크롤되도록 구현합니다.
7. **신규/수정 FrontEnd 버튼 스타일 및 굵은 외곽선 통일 규칙**
   - 신규/수정되는 모든 FrontEnd(`WEB`/`APP`)의 단일 액션, 경고성(삭제/초기화), 1~5개 가로 묶음 버튼 전체에 **`border-2`(굵은 외곽선)**를 적용하며 **외곽선 색상은 각 버튼의 바탕색과 동일**하게 통일합니다.
   - 선택(활성) 버튼은 `bg-[#003d9b] border-[#003d9b] text-white font-bold`, 미선택(기본) 버튼은 `bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200`를 적용합니다. (경고성·보조 버튼은 고유 바탕색과 동일 외곽선색 유지)
   - 모든 웹 페이지·모달의 `<section>` 외곽 사각형과 섹션 내 입력 항목 묶음 사각형의 테두리 색상은 파랑색(`border-2 border-[#003d9b]` 또는 `border-[#003d9b]`)으로 일괄 통일합니다.
8. **공통 메시지(`TB_COM_MSG`) 관리 및 출력 표준**
   - 메시지 유형은 `SUC`(정상), `ERR`(오류), `INF`(안내), `WRN`(경고)으로 분류하며, 통합 채번 구조 `MSG_{유형(3자리)}_{모듈약어(3자리)}_{일련번호(5자리: 00001~99999)}` (예: `MSG_SUC_COM_00001`, `MSG_ERR_QOT_00001`)를 따릅니다.
   - 백엔드에서 `code: 'MSG_ERR_QOT_00001'`과 함께 메시지를 반환하거나, 프론트엔드 초기화 시 `TB_COM_MSG`를 1회 캐싱해 `getMsg('MSG_SUC_COM_00001')` 형태로 일관되게 출력합니다.

---

## 3. 화면 ID 및 회원 ID 채번 표준

- **회원 구분 및 ID 채번 (`12자리`: `구분코드(1B) + YYYYMM(6B) + 일련번호(5자리)`)**
  - `C`: 고객(Client) — 예: `C20261100001`
  - `S`: 용역/시공사(Service) — 예: `S20261100001`
  - `A`: 관리자(Admin) — 예: `A20261100001`
  - `L`: 근로자(Labor) — 예: `L20261100001`
- **화면 ID 명명 규칙 (`WEB/APP 1:1 대칭`)**
  - 형식: `WEB-{도메인}-{모듈}-{6자리 숫자}` / `APP-{도메인}-{모듈}-{6자리 숫자}`
  - 도메인 약어: `CLNT`(고객), `SRVC`(용역/시공사), `ADMN`(관리자)
  - 6자리 계층 채번: Main(`{대}{중}00`) → 하위 모달1(중분류 `+1`) → 하위 모달2(소분류 `+1`)
  - 백엔드 API 경로: `/api/{도메인 소문자}/{모듈 소문자}/{6자리}` (예: `GET /api/admn/prd/010000`)
  - 독립 폴더명: `api_{WEB}_{도메인}_{모듈}_{6자리}/route.js`

---

## 4. 주요 비즈니스 및 운영 규칙 요약

- **직원/팀구성 및 팀 단위 청약 (`WEB/APP-SRVC-PTN-010000`)**
  - 직원은 인원수 제한 없이 등록·수정·비활성화 가능 (`TB_SERVICE_STAFF`).
  - 팀 생성 시 제1팀장(`TEAM_LEADER_STAFF_NO`) 1명 필수 지정, 팀원 0명(1인 팀장 팀) 허용 (`TB_SERVICE_TEAM`).
  - 청약 체결(`CONTRACT_CONFIRMED` / `PAID`) 즉시 이용자 화면에 시공사 대표자 전화번호 및 담당 팀장 전화번호를 공개합니다.
- **양방향 정보 이용료 (VAT 포함)**
  - **이용자(고객) 1차 정보 이용료 (`CLNT_FEE_POLICY`)**: 정기청소 `16,500원` / 계절가전 `9,900원` / 입주·이사 `16,500원` 고정 정액.
  - **시공사 2차 정보 이용료 (`SRVC_FEE_TIER`)**: 고객 확정 지정가 구간별 기본 정액(`16,500원 ~ 330,000원`)에 멤버십 등급(`FREE` 0% / `BASIC` 30% / `PRO` 60% / `MASTER` 100%) 감면율 적용.
- **시공사 월정액 멤버십 및 환불**
  - 월중 신규 유료 가입·상위 등급 업그레이드는 익월 1일 00:00 정기결제 승인 시점부터 적용(`NEXT_PRD_CD`).
  - 월중 탈회(`WITHDRAWN`) 시: 7일 이내 미사용 100% 환불, 이후 또는 1회 이상 사용 시 4주(28일) 기준 경과 1주(7일)당 25% 차감 환불.
- **발주 등록 시 유료 통합 우선 푸시**
  - 유료 회원(`BASIC`/`PRO`/`MASTER`)은 `0초` 실시간 푸시, 무료 회원(`FREE`)은 `20초` 후 예약 발송 (`TB_SYS_POLICY_CONFIG.PUSH_PRIORITY_MODE_YN` 설정에 따름).
- **로그인 및 세션 정책**
  - 슬라이딩 세션으로 영구 유지하며, 1계정당 `APP 1대 + WEB 1대` 동시 접속을 허용합니다.
- **1~6단계 메인 업무 흐름 및 상태 전이 기준 (`TB_ORDER_MSTR` / `TB_QUOTE_APPLY`)**
  - **1단계 (회원가입·로그인·기본세팅)**: 12자리 회원 ID 채번(`C`/`S`/`A`/`L`), 알리고 SMS 인증, 5대 필수 약관 동의, `APP 1대 + WEB 1대` 슬라이딩 세션, 시공사 가입 시 `FREE` 등급 자동 부여
  - **2단계 (고객 발주 등록, `WEB-CLNT-REQ-010100`)**: `ORD_REG` 없이 즉시 `TB_ORDER_MSTR.ORDER_STATUS = 'BID_OPEN'` 등록
  - **3단계 (시공사 청약 신청, `WEB-SRVC-QOT-010100`)**: `TB_QUOTE_APPLY.QUOTE_STATUS = 'APPLIED'` (시공사 취소 `'SRVC_CANCELLED'`, 이용자 취소 `'ORD_CANCEL'`), `TB_ORDER_MSTR.ORDER_STATUS = 'WAITING_FOR_FIRST_PAYMENT'`
  - **4단계 (고객 1차 정보이용료 결제, `WEB-CLNT-PAY-010100`)**: `TB_ORDER_MSTR.ORDER_STATUS = 'WAITING_FOR_SECOND_PAYMENT'`
  - **5단계 (시공사 2차 정보이용료 결제·최종 매칭 확정, `WEB-SRVC-QOT-020200`)**: `TB_QUOTE_APPLY.QUOTE_STATUS = 'SELECTED'`, `TB_ORDER_MSTR.ORDER_STATUS = 'CNTR_CONFIRMED'` (양측 연락처 공개)
  - **6단계 (시공 진행 및 청소 완료, `WEB-SRVC-JOB-020000` / `WEB-CLNT-JOB-010100`)**: `TB_ORDER_MSTR.ORDER_STATUS = 'SVC_PROGRESS' -> 'SVC_COMPLETED'` (`SETTL_COMPLETED` 미사용)

---

## 5. 작업 전후 필수 절차 및 문서 전체 재작성 의무 (Zero Regression)

1. **사전 문서 검증**: 작업 전 `.cursorrules` 1장(Quick Action Router) 및 6장(화면 ID 마스터 목록)과 `guide/*.md`를 먼저 확인합니다.
2. **수정 범위 최소화 및 섹션 단위 격리 수정**:
   - 요청된 화면 ID의 1:1 독립 프론트엔드/백엔드 파일만 최소 범위로 수정합니다.
   - 페이지 또는 모달 내부에서도 **사용자가 수정을 명시한 특정 섹션(상단/중단/하단/특정 탭·버튼·이벤트)과 그에 연결된 백엔드 핸들러만 정밀 수정**합니다.
   - 같은 화면(파일) 안에 있더라도 사용자가 언급하지 않은 다른 섹션의 UI, 기존 입력 폼, 기존 조회(GET)·목록·상태값·유효성 검증 로직, 타 화면 ID 폴더, 공통 레이아웃(`h-screen flex flex-col overflow-hidden`), `lib/db.ts`는 단 한 줄도 임의로 변경하거나 삭제하지 않습니다.
   - 기존에 정상 작동하던 API 엔드포인트, 상태 관리(State), props 인터페이스, DB 테이블·컬럼명·FK, 공통 코드(`TB_COM_CODE`)를 임의로 변경·삭제하지 않습니다.
3. **Git diff 자가 검증**: 수정 완료 후 `git diff`로 무관한 파일이나 기존 CRUD·타 섹션 로직이 변경되었는지 점검하고, 오염된 부분이 있다면 `git checkout -- <파일경로>`로 즉시 원복합니다.
4. **프로그램 분석 명세서(MD) 및 CSV 동기화 규칙**:
   - 작업 완료 후 `.cursorrules` 5장 및 `guide/08_프로그램_분석명세서_작성표준.md`에 따라 `docs/program_md/`에 프로그램 분석 결과 명세서 MD 파일을 작성합니다.
   - **신규 개발 시**: 새 MD 파일을 작성합니다.
   - **수정 개발 시**: 기존 MD 파일의 **내용 전체를 삭제한 뒤 수정 및 보완된 전체 내용으로 다시 작성**합니다.
   - 이후 `docs/쓸고딱고_2단계_6단계_상세흐름_및_MD매핑.csv`를 동기화한 뒤, REST API·DML 교차 검증 결과를 포함해 최종 보고합니다.
5. **거버넌스 규칙 및 화면 ID 파일 변경 시 전체 재작성 원칙**:
   - 프로젝트의 Rule 또는 새로운 WEB·APP 화면 ID가 추가·수정·삭제되어 `.cursorrules`, `RULES.md`, `.gemini/GEMINI.md`, `.agent/workflows/safe-update.md` 파일을 변경해야 할 경우, 해당 파일의 **기존 내용 전체를 삭제하고 수정과 보완이 반영된 전체 내용으로 다시 작성**합니다.

---

## 6. 분석 선행 및 실행 프롬프트 생성 규칙 (`신규/수정 개발해줘 : [화면ID]`)

사용자가 채팅창에 `신규/수정 개발해줘 : [화면ID]` (상세 섹션/기능 기술 포함 여부 무관) 형식으로 입력하면, AI는 **FrontEnd React 및 Backend Node.js + Express 전문가**로서 아래 2단계 절차를 수행합니다.

### 1단계: Read-Only 분석 & 실행 프롬프트 생성 (코드 수정 절대 금지)
- 프론트엔드(`index.jsx`/`index.tsx`) 및 백엔드(`route.js`) 파일을 수정하지 않고 아래 **4가지 항목**을 순서대로 정리해 출력합니다.
  1. **[1] 대상 화면 및 파일 분석 결과**: 화면 ID(`WEB`/`APP`), 화면 유형, 참조 `guide/*.md`, 1:1 매핑 파일 경로, **REST API 송수신 항목 완전성 및 백엔드 DML(`INSERT`/`UPDATE`/`DELETE`) 컬럼·WHERE 조건 ↔ `guide/03_데이터베이스_DDL.md` 스키마 교차 검증 분석 결과**
  2. **[2] 처리할 내용 (섹션별·계층별 상세)**: FrontEnd(상단/중단/하단 섹션 격리), BackEnd(API·쿼리·유효성·WEB/APP 동등성), **절대 보호 대상 범위**
  3. **[3] 처리 순서 (Step-by-Step 실행 계획)**: 1단계(Git 점검) → 2단계(백엔드 API·DML 정합성 구현) → 3단계(프론트엔드 섹션 UI·API 연동) → 4단계(`git diff` 점검 및 회귀 테스트) → 5단계(`docs/program_md/` MD 작성/전체 재작성 및 CSV 동기화)
  4. **[4] 실행용 안티그래비티 AI 프롬프트 (복사용 코드 블록)**: `[대상 파일 @멘션]`, `[처리할 내용]`, `[처리 순서]`, `[REST API 및 DML 컬럼 교차 검증 조건]`, `[기존 기능 보호 및 MD/CSV 동기화 지시]`가 포함된 완성형 프롬프트
- 출력 마지막에 *"위 분석 내용과 처리 순서를 확인하신 뒤, 생성된 실행 프롬프트를 입력하거나 승인해 주시면 코드 수정을 시작합니다."*라고 안내하고 대기합니다.

### 2단계: 사용자 승인(또는 생성된 프롬프트 입력) 후 실제 개발 및 문서화
- `/safe-update` 절차에 따라 최소 범위 수정 → REST API·DML 무결성 및 `git diff` 오염 점검(오염 시 즉시 원복) → 동작 검증 → `docs/program_md/` MD 신규 작성(수정 시 기존 내용 전체 삭제 후 전면 재작성) → CSV 동기화까지 완료합니다.
