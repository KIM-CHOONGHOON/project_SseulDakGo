# WEB-ADMN-SYS-010200 (시공사 월정액 멤버십 상품 및 알림 정책 관리)

## 1. 화면 개요
- **화면 ID**: `WEB-ADMN-SYS-010200`
- **한글 화면명**: 시공사 월정액 멤버십 상품 및 알림 정책 관리
- **프론트엔드 경로**: `SseulDakGo_Web/Admin/frontend/WEB-ADMN-SYS-010200/index.jsx`
- **백엔드 경로**: `SseulDakGo_Web/Admin/backend/api_WEB_ADMN_SYS_010200/route.js`
- **관리자 콘솔 연결**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`WebAdmnCom010000` > 공통 정보 관리 > 상품 정보 관리)

## 2. 1:1 백엔드 API 명세 (`/api/admn/sys/010200`)
- **`GET /api/admn/sys/010200?useYn=ALL|Y|N`**
  - `TB_SYS_POLICY_CONFIG` (`PUSH_PRIORITY_MODE_YN`) 및 `TB_SRVC_MEMBERSHIP_PRD` 목록 + `TB_SRVC_MEMBERSHIP_SUB` 등급별 활성 구독자 수(`activeSubCnt`) 반환
- **`POST /api/admn/sys/010200`**
  - 신규 멤버십 상품 등록 (`PRD_CD` 정규식 및 중복 검사 `409 ERR_DUPLICATE_PRD_CD`)
- **`PUT /api/admn/sys/010200`**
  - `actionType: 'UPDATE_PUSH_POLICY'`: 글로벌 우선 푸시 스케줄링(`PUSH_PRIORITY_MODE_YN`) 저장
  - `actionType: 'UPDATE_PRODUCT'`: 기존 상품 정책 수정
- **`DELETE /api/admn/sys/010200?prdCd={PRD_CD}`**
  - `'FREE'` 상품 삭제 차단 (`400`), `TB_SRVC_MEMBERSHIP_SUB` 이력 존재 시 삭제 차단 (`409 ERR_PRODUCT_IN_USE`)

## 3. 사용 데이터베이스 테이블
- `TB_SRVC_MEMBERSHIP_PRD` (`PRD_CD`, `PRD_NM`, `PRD_DESC`, `MONTHLY_FEE_AMT`, `FEE_DISCOUNT_RATE`, `MAX_REGION_CNT`, `MAX_TEAM_CNT`, `PUSH_DELAY_SEC`, `BADGE_TYPE_CD`, `SORT_ORD`, `USE_YN`)
- `TB_SRVC_MEMBERSHIP_SUB` (`SUB_NO`, `SERVICE_USER_NO`, `PRD_CD`, `SUB_STAT_CD`)
- `TB_SYS_POLICY_CONFIG` (`POLICY_KEY`, `POLICY_VAL`)

## 4. 프론트엔드 UI/State 구성
- 상단 글로벌 우선 푸시 스케줄링 토글 바 (`PUSH_PRIORITY_MODE_YN`)
- 4-Tier 멤버십 요약 카드 (`FREE`, `BASIC`, `PRO`, `MASTER`) 및 선택 하이라이트
- 좌측 상품 마스터 목록 테이블 (상태 필터 `ALL`/`Y`/`N`, 신규 등록 전환)
- 우측 상품 정책 상세 설정 폼 (등록/수정/삭제)
