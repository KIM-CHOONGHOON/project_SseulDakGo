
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

## 수정 이력 (2026-12-03) - `TB_SERVICE_SPECIALTY` 및 `TB_SERVICE_CERT` 최신 스키마 동기화
- **내용:** `GET/PUT /api/srvc/myp/020100`에서 `TB_SERVICE_SPECIALTY` 코드-한글명 매핑 및 저장 동기화, `TB_SERVICE_CERT` 최신 컬럼(`OWNER_TYPE`, `OWNER_NO`, `SRVC_NO`, `CUSTOM_CERT_NM`, `ISSUER_NM`, `DOC_TYPE_CD`, `ISSUED_YM`, `CERT_MASTER_CD`, `REVIEW_STAT_CD`, `DEL_YN`) 반영.
- **대상 파일:** `preview/server.js`
- **프론트엔드 조회 바인딩 및 라벨 수정 (2026-12-03)**: `GET /api/srvc/myp/020100` 응답의 `cleanServiceTypes`를 `setCleanServiceTypes`로 바인딩하고, `"문서 구분 (CERT_DOC_TYPE)"` 라벨을 `"문서 구분"`으로 변경.
- **자격·수료증 저장 보완 및 검색 모달 연동 (2026-12-03)**: `PUT /api/srvc/myp/020100`에 `TB_SERVICE_CERT` 중복 검증(`409 ERR_DUPLICATE_CERT`), 기존 건 `UPDATE`(`certSeq`), 신규 건 `CERT_SEQ` 채번 `INSERT` 적용 및 `"항목 검색"` 버튼에 `WEB-SRVC-MYP-020102` 모달 연동.
- **자동 바인딩 상태 세터 수정 (2026-12-03)**: `WEB-SRVC-MYP-020102` 선택 항목을 `setDocType`, `setServiceCat`, `setKeyword`로 바인딩하도록 수정.
- **자격·수료증 추가/변경/삭제 구현 (2026-12-03)**: `"자격/수료증 검색"` + `"자격/수료증 추가"` 버튼 추가, 등록 목록 행별 **`변경` (`WEB-SRVC-MYP-020103`)** 및 **`삭제` (`WEB-SRVC-MYP-020104`)** 버튼 구현, `PUT /api/srvc/myp/020100` `deletedCertSeqs` 논리삭제(`DEL_YN = 'Y'`) 반영.

---
## 변경 이력 (2026-12-03)
- **등록 개수 제한 해제**: 기존 최대 5건 등록 제한을 해제하여 개수 제한 없이 자격·수료증 등록/수정 가능 (`WEB-SRVC-MYP-020100`, `PUT /api/srvc/myp/020100`).
- **5건 페이징 (`<PaginationBar />`) 적용**: `"등록 자격·수료증"` 목록을 페이지당 5건씩 표시하고, 목록 우측 하단에 `|< < [1] > >|` 페이징 바를 배치.
- **변경 모달 연동 (`WEB-SRVC-MYP-020103`)**: 목록 행의 `변경` 버튼 클릭 시 `[WEB-SRVC-MYP-020103]` 모달을 열어 상세 정보를 수정하고 반영.
- **삭제 처리 (`WEB-SRVC-MYP-020104`)**: 목록 행의 `삭제` 버튼 클릭 시 `[WEB-SRVC-MYP-020104]` 안내 후 `deletedCertSeqs`로 보관하여 `[내 정보 저장]` 시 `DEL_YN = 'Y'` 논리삭제 수행.

- **삭제 확인 모달 연동 (`WEB-SRVC-MYP-020104`)**: 목록 행의 `삭제` 버튼 클릭 시 `window.confirm` 대신 `WebSrvcMyp020104Modal`을 오픈하여 삭제 확인 후 목록 제거 및 `deletedCertSeqs` 보관을 처리.
