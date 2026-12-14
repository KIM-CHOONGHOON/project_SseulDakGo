# WEB-SRVC-COM-010000 — 시공사 메인 대시보드

## 1. 개요
- **화면 ID**: `WEB-SRVC-COM-010000`
- **화면 유형**: 페이지 (시공사 메인 대시보드)
- **파일 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`, `SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010000/index.jsx`

## 2. 상단 환영 배너 (`2026-12-11` 수정)
- `'{partnerCompNm || partnerName} 파트너님, 환영합니다'` 가로 1줄 출력.
- 하단 3줄 안내 문구(선착순 단독 청약 안내 + 이용자·시공사 책임 정산 + 플랫폼 운영사 책임 없음 안내).
- `청소 전문 분야`, `보유 자격 및 수료` 상단 정렬(`-mt-4`) 및 우측 끝 `/storage/sseuldakgo/logo/청소기_쓸고딱고.jpg` 로고 이미지 출력.
