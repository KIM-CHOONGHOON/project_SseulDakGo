# WEB-CLNT-MYP-010101 — 내 정보 관리

## 1. 개요
- **화면 ID**: `WEB-CLNT-MYP-010101`
- **화면 유형**: 모달 (`WebClntMyp010101Modal`)
- **프론트엔드**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-MYP-010101/index.jsx`
- **백엔드 API**: `SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010101/route.js` (`GET/PUT/PATCH /api/clnt/myp/010101`)

## 2. 구성 섹션 (2026-12-10 분리 반영)
- **Section 1**: 회원 기본 정보 (`userName`, `userPhone`, `userEmail`, `memberType`, `logoUrl`)
- **Section 3**: 사업자등록증 업로드 및 진위확인 (`bizFileName`, `bizName`, `bizCeo`, `bizNum`, `bizDate`, `bizVerifyStatus`)
- **Section 5**: 비밀번호 변경 및 회원 탈회 연동 (`onOpenWithdraw`)
- *(참고)* 기존 `청소 요청 주 주소` 및 `보유 건물 및 객실(호실) 다중 등록 관리` 섹션·백엔드 필드는 `WEB-CLNT-MYP-010102`로 완전 분리·제거됨.
