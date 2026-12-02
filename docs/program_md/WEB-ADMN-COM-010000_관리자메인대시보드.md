# [WEB-ADMN-COM-010000] 관리자 메인 대시보드 (통합 운영 대시보드)

## 1. 화면 및 아키텍처 개요
- **화면 ID**: `WEB-ADMN-COM-010000`
- **접속 경로**: `http://localhost:3000/admin`
- **프론트엔드**: `SseulDakGo_Web/Admin/frontend/WEB-ADMN-COM-010000/index.jsx`, `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`/admin` 분기)
- **백엔드 API**: `GET /api/admn/com/010000` (`SseulDakGo_Web/Admin/backend/api_WEB_ADMN_COM_010000/route.js`, `preview/server.js`)

## 2. 주요 기능 및 DB 연동
- **4대 KPI**: 금월 신규 청소용역 등록, 시공사 청약 신청, 최종 매칭 확정, 누적 플랫폼 정보 이용료 (`TB_ORDER_MSTR`, `TB_ORDER_DTL`)
- **지역별 등록·청약·매칭 현황** 및 **지역별·청소 유형별 수수료 원장** 집계
- **최근 발주 및 시공사 선착순 매칭 실시간 현황**: 검색(`keyword`), 상태(`status`), 기간(`period`), 지역(`region`), 행 수(`5/10/20`) 및 페이지네이션 지원
