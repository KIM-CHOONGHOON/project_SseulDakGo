# WEB-CLNT-COM-010202 고객 대표 사진/회사 로고 이미지 변경 (Sub Modal)

## 1. 프로그램 기본 정보
- **화면 ID**: `WEB-CLNT-COM-010202` (APP: `APP-CLNT-COM-010202`)
- **화면명**: 고객 대표 사진 / 회사 로고 이미지 변경 모달
- **유형**: Sub Modal (호출 부모: `WEB-CLNT-COM-010200` 고객 전용 홈 대시보드)
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010202/index.jsx`
- **백엔드 API**: `GET / POST / DELETE /api/clnt/com/010202` (`SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010202/route.js`)

## 2. 주요 기능
1. **대표 사진 / 회사 로고 조회 (`GET /api/clnt/com/010202`)**: `TB_USER.PROFILE_IMG_URL` 조회.
2. **이미지 업로드 및 저장 (`POST /api/clnt/com/010202`)**: JPG/PNG/WEBP (최대 5MB) 업로드 후 `C:\SseulDakGo_Storage\project\client_logo` 및 `TB_USER.PROFILE_IMG_URL` 반영.
3. **로고 초기화 (`DELETE /api/clnt/com/010202`)**: `TB_USER.PROFILE_IMG_URL = NULL` 처리.

---
## 변경 이력 (2026-12-05)
- **UI 디자인 통일 (`WEB-SRVC-COM-010100` 동일 규격)**: `현재 로고 vs 변경 미리보기` 1:1 원형 비교 UI, `새 대표 로고 이미지 파일 등록` 드롭존(권장 400×400px 이상), 하단 `기본 로고로 초기화` / `취소` / `로고 저장` 푸터로 개편.
- **부모 대시보드 연동 (`WEB-CLNT-COM-010200`)**: `WebClntCom010200` 내 `isClientLogoModalOpen` 상태 및 `로고변경` 버튼 연동 완료.
