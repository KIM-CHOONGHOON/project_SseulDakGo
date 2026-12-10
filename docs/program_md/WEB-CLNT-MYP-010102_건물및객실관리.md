# WEB-CLNT-MYP-010102 — 건물 및 객실 관리

## 1. 개요
- **화면 ID**: `WEB-CLNT-MYP-010102`
- **화면 유형**: 모달 (`WebClntMyp010102Modal`)
- **기능**: 이용자 보유 건물(주소) 및 객실(호실, 평형/구조, 방 개수, 화장실 개수) 1:N 등록·조회·수정·논리삭제 및 주 주소(`MAIN_ADDR_YN`) 단일 지정 관리.

## 2. 파일 구성
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-MYP-010102/index.jsx`
- **백엔드 API**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010102/route.js`
- **프리뷰 서버 라우트**: `preview/server.js` (`/api/clnt/myp/010102` GET/POST/PUT/DELETE)
- **프리뷰 빌드**: `scripts/build-preview.js`

## 3. API 명세 (`/api/clnt/myp/010102`)
- `GET ?userNo=...`: `TB_CLIENT_BUILDING` + `TB_CLIENT_BUILDING_ROOM` 조회 (`USE_YN = 'Y'`)
- `POST`: `MAIN_ADDR_YN = 'Y'` 시 기존 건물 `'N'` 초기화 후 건물 및 객실(`ROOM_CNT`, `BATH_CNT` 포함) 1:N 트랜잭션 등록
- `PUT`: 건물 정보 수정 및 기존 객실 논리삭제 후 새 객실 목록 등록
- `DELETE ?bldgNo=...&userNo=...`: 건물 및 하위 객실 `USE_YN = 'N'` 논리삭제
