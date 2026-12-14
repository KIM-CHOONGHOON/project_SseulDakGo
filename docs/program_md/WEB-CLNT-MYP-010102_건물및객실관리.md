# WEB-CLNT-MYP-010102 — 건물 및 객실 관리

## 1. 개요
- **화면 ID**: `WEB-CLNT-MYP-010102`
- **화면 유형**: 모달 (`WebClntMyp010102Modal`)
- **기능**: 이용자 보유 건물(건물 종류, 주소) 및 객실(호실, 평형/구조, 방 개수, 화장실 개수) 1:N 등록·조회·수정·논리삭제 및 주 주소(`MAIN_ADDR_YN`) 단일 지정 관리.

## 2. 파일 구성
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-MYP-010102/index.jsx`
- **백엔드 API**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010102/route.js`
- **프리뷰 서버 라우트**: `preview/server.js` (`/api/clnt/myp/010102` GET/POST/PUT/DELETE)
- **프리뷰 빌드**: `scripts/build-preview.js`

## 3. API 명세 (`/api/clnt/myp/010102`)
- `GET ?userNo=...`: `TB_CLIENT_BUILDING` (`BLDG_TYPE_CD` 포함) + `TB_CLIENT_BUILDING_ROOM` 조회 (`USE_YN = 'Y'`)
- `POST`: `MAIN_ADDR_YN = 'Y'` 시 기존 건물 `'N'` 초기화 후 건물(`BLDG_TYPE_CD` 포함) 및 객실(`ROOM_CNT`, `BATH_CNT` 포함) 1:N 트랜잭션 등록
- `PUT`: 건물 정보(`BLDG_TYPE_CD` 포함) 수정 및 기존 객실 논리삭제 후 새 객실 목록 등록
- `DELETE ?bldgNo=...&userNo=...`: 건물 및 하위 객실 `USE_YN = 'N'` 논리삭제

## 4. 건물 종류(`BLDG_TYPE_CD`) 통합 관리 상세 분석 (`2026-12-14` 추가)
1. **DB (`TB_CLIENT_BUILDING`)**:
   - `BLDG_TYPE_CD` (`VARCHAR(30) DEFAULT 'APARTMENT'`, 예: `APARTMENT` 아파트, `OFFICETEL` 오피스텔, `VILLA` 빌라/다세대, `ONE_ROOM` 원룸/단기임대, `OFFICE` 사무실/상가) 컬럼을 통해 건물 단위 유형을 영속 관리.
2. **백엔드 (`api_WEB_CLNT_MYP_010102/route.js`)**:
   - `GET`: `SELECT` 절에 `BLDG_TYPE_CD` 포함 반환.
   - `POST` / `PUT`: 요청 Body에서 `bldgTypeCd`를 수신해 `TB_CLIENT_BUILDING.BLDG_TYPE_CD`에 `INSERT` / `UPDATE` (미입력 시 기본값 `'APARTMENT'`).
3. **프론트엔드 (`WEB-CLNT-MYP-010102/index.jsx`)**:
   - `1. 건물 및 객실 등록/수정` 폼에 **건물 종류** 선택 버튼/드롭다운 UI 추가 (`.cursorrules` 9.4항 `border-2` 통일 규칙 준수).
   - `2. 등록된 건물 목록` 카드에 선택된 건물 종류 배지 표시 (`예: 아파트`, `오피스텔`).
   - 향후 `WEB-CLNT-REQ-010100`에서 주소 선택 시 해당 건물의 `BLDG_TYPE_CD`를 자동 연동할 수 있도록 기반 제공.
