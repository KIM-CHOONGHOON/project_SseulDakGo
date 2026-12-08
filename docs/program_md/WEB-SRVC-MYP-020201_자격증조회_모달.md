# 프로그램 분석 결과 명세서: WEB-SRVC-MYP-020201 (직원 상세관리용 자격증 조회 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-MYP-020201` (모달) / 대칭 APP ID: `APP-SRVC-MYP-020201`
- **프론트엔드 경로**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-MYP-020201/index.jsx` (`WebSrvcMyp020201Modal`)
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_MYP_020201/route.js` (`GET /api/srvc/myp/020201`)

---

## 2. 수정 및 보완 내역
1. `WEB-SRVC-MYP-020102`의 프론트엔드(`index.jsx`)와 백엔드(`route.js`)를 1:1 독립 복제하고, 소스 내 모든 `020102` 식별자를 `020201`로 변경.
2. `WEB-SRVC-MYP-020201`에서 선택한 자격증/수료증 정보(`onSelectItem`)가 `WEB-SRVC-MYP-020200` 상세관리의 `"보유 자격증·수료증·경력 내역"` 입력 폼에 전달되도록 연동.
3. `WEB-SRVC-MYP-020200` 상세관리 섹션 제목에서 `(N개 추가/논리삭제)` 문구 제거 (`"청소용역 전문분야 설정"`, `"보유 자격증·수료증·경력 내역"`).
