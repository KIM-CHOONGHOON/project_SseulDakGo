---
description: 쓸고닦고(SseulDakGo) React/Node.js 전문가 모드, 분석 선행·실행 프롬프트 생성, 섹션 단위 격리 수정·REST API/DML 교차 검증·CSV 동기화 워크플로우
---
1. **[1단계: Read-Only 분석 모드] 전문가 역할 및 대상 식별 (코드 수정 금지)**: FrontEnd **React** 및 Backend **Node.js + Express** 전문가 모드로서, `.cursorrules`의 [1. Quick Action Router]와 [6. 화면 ID 마스터 목록], `RULES.md`, `.gemini/GEMINI.md`, 그리고 연관된 `guide/*.md` 세부 문서를 먼저 조회한다.
   - `신규/수정 개발해줘 : [화면ID]` 요청 수신 시 프론트엔드(`index.jsx`/`index.tsx`) 및 백엔드(`route.js`) 파일을 절대 먼저 수정하지 않고, 해당 `[화면ID]`와 1:1 매칭되는 파일 경로 및 상세 섹션·기능 요구사항을 파싱한다.
2. **REST API 및 DB DML(`INSERT`/`UPDATE`/`DELETE`) 교차 검증 분석**:
   - 프론트엔드-백엔드 간 REST API 송수신 명세(Request Body, Query Params, Response JSON 필드명, 데이터 타입, 필수/선택 여부, 에러 코드) 완전성을 분석한다.
   - 백엔드 `INSERT`/`UPDATE`/`DELETE` 쿼리의 대상 컬럼명과 `WHERE` 조건절 컬럼이 `guide/03_데이터베이스_DDL.md`의 실제 스키마와 일치하는지 확인하고, 입력 파라미터 및 실행 결과가 REST API·프론트엔드와 100% 연동되는지 분석한다.
   - **1~6단계 메인 업무 흐름 상태값 정합성 확인**: `BID_OPEN` → `WAITING_FOR_FIRST_PAYMENT` → `WAITING_FOR_SECOND_PAYMENT` → `CNTR_CONFIRMED` → `SVC_PROGRESS` → `SVC_COMPLETED` (`ORD_REG`/`SETTL_COMPLETED` 미사용) 및 `TB_QUOTE_APPLY.QUOTE_STATUS`(`APPLIED`, `SELECTED`, `SRVC_CANCELLED`, `ORD_CANCEL`, `AUTO_CLOSED`) 기준 준수 여부를 검증한다.
3. **4대 분석 보고 및 실행용 안티그래비티 AI 프롬프트 출력 후 승인 대기**:
   - 아래 4가지 항목을 순서대로 출력한다:
     * **[1] 대상 화면 및 파일 분석 결과** (화면 ID, 유형, 참조 가이드, 1:1 파일 경로, REST API·DML 교차 검증 결과)
     * **[2] 처리할 내용** (FrontEnd 섹션별 상세, BackEnd 상세, 절대 보호 대상 범위)
     * **[3] 처리 순서** (1단계 Git 점검 → 2단계 백엔드 구현 → 3단계 프론트엔드 구현 → 4단계 `git diff`·회귀 테스트 → 5단계 MD/CSV 동기화)
     * **[4] 실행용 안티그래비티 AI 프롬프트** (` ```text ... ``` ` 코드 블록)
   - 마지막에 *"위 분석 내용과 처리 순서를 확인하신 뒤, 생성된 실행 프롬프트를 입력하거나 승인해 주시면 코드 수정을 시작합니다."*라고 안내하고 대기한다.
4. **[2단계: 승인 후 실행] Git 상태 사전 점검**: `git status`와 `git diff`를 실행해 현재 작업 트리에 미정리 변경사항이 있는지 점검한다.
5. **섹션 단위 격리 수정 및 1:1 독립 경로 최소 수정**: 지시받은 화면 ID의 1:1 독립 프론트엔드 및 전용 백엔드 파일 중 **사용자가 수정을 명시한 특정 섹션과 연결 핸들러만 정밀 수정**한다. 같은 파일 내 미언급 타 섹션 UI, 기존 입력 폼, 기존 조회(GET)·목록·상태값·유효성 검증 로직, `lib/db.ts`, 타 화면은 절대 변경·삭제하지 않는다. 신규/수정되는 FrontEnd 버튼은 `border-2`(바탕색과 동일한 외곽선 색) 및 선택(`bg-[#003d9b] text-white`)/미선택(`bg-slate-100 text-slate-700`) 통일 규칙을 준수하고, `<section>` 및 입력 항목 묶음 사각형 외곽선은 파랑색(`border-2 border-[#003d9b]`)으로 통일하며, 오류·정상·안내 메시지는 `TB_COM_MSG` (`MSG_{유형3}_{모듈3}_{00001~99999}`, `getMsg('MSG_SUC_COM_00001')`) 표준을 따른다.
6. **Git diff 오염 전수 점검 및 즉시 원복**: 코드 수정 완료 후 `git diff`를 실행하여 요청과 무관한 기존 CRUD, 동일 파일 내 미언급 섹션, 타 화면 ID 폴더, DB 설정(`lib/db.ts`, `.env.local`)이 변경되었는지 전수 점검한다. 무관한 파일이나 기존 로직이 변경되었다면 즉시 `git checkout -- <파일경로>`로 원상복구한다.
7. **로컬 동작 검증**: 로컬 서버 및 내장 브라우저에서 신규·수정 기능과 함께 기존 조회/등록/수정/삭제 기능이 모두 정상 동작하는지 검증한다.
8. **프로그램 분석 결과 명세서(MD) 작성 및 전체 재작성**: `.cursorrules` 5장 및 `guide/08_프로그램_분석명세서_작성표준.md`에 따라 `docs/program_md/`에 해당 화면의 프로그램 분석 결과 명세서 MD 파일을 작성한다. 이때 **신규 개발일 때는 새 파일을 작성하고, 수정 개발일 때는 기존 MD 파일의 내용 전체를 삭제한 뒤 수정과 보완이 반영된 전체 내용으로 처음부터 다시 작성**한다.
9. **CSV 매핑 동기화 및 거버넌스 파일 전체 재작성**: `docs/쓸고딱고_2단계_6단계_상세흐름_및_MD매핑.csv`를 기존 인코딩과 열 구조를 유지한 채 최신 상태로 동기화하고, 완료 보고서에 REST API·DML 교차 검증 결과를 명시한다. 만약 이번 작업으로 프로젝트의 Rule 또는 새로운 WEB·APP 화면 ID가 추가·수정·삭제되어 `.cursorrules`, `RULES.md`, `.gemini/GEMINI.md`, `.agent/workflows/safe-update.md` 파일이 변경되어야 하는 경우, 수정 대상 파일의 **기존 내용 전체를 삭제하고 수정과 보완이 반영된 전체 내용으로 다시 작성**한 뒤 최종 보고한다.
