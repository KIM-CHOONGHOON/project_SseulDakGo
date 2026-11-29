
---

## 수정 이력 (2026-11-29)
- **내용:** 사업자 정보 저장(`PUT /api/srvc/myp/020101`) 시 대표자 → 시공사 직원(`L+YYYYMM+순번`, `LEADER`) 및 팀장(`TB_SERVICE_TEAM`, `TB_SERVICE_TEAM_MEMBER`) 자동 연동, 사업자번호/대표자 변경 시 기존 대표자 `DEL_YN = 'Y'` 논리 삭제 처리
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020101/route.js`

---

## 수정 이력 (2026-11-29)
- **내용:** `api_WEB_SRVC_MYP_020101/route.js` 내 대표자 → 직원/팀장 자동 연동 쿼리를 실제 테이블 컬럼(`USER_NO`, `STAFF_TEL`, `STAFF_ROLE_CD`, `USE_YN`, `TEAM_LEADER_STAFF_NO`, `REG_ID`, `MOD_ID`) 및 3단계 FK 순서(`직원 INSERT(TEAM_NO=NULL)` → `팀 INSERT` → `직원 TEAM_NO UPDATE`, 변경 시 기존 대표자 `USE_YN='N'`)로 수정
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020101/route.js`

---

## 수정 이력 (2026-11-29)
- **내용:** `TB_SERVICE_TEAM` 자동 생성 시 `TEAM_NM` 고정값을 `'대표팀'`에서 `'회사 대표팀'`으로 변경
- **대상 파일:** `SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020101/route.js`
