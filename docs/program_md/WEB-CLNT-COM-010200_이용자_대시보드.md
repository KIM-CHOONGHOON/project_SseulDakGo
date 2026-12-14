# WEB-CLNT-COM-010200 — 이용자 대시보드

## 1. 개요
- **화면 ID**: `WEB-CLNT-COM-010200`
- **화면 유형**: 페이지 (이용자 메인 대시보드)
- **파일 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`

## 2. 상단 GNB 메뉴 및 모달 연동
- **`회원 정보`** 드롭다운 메뉴 (기존 `내 정보` 단일 메뉴에서 변경):
  - **`내 정보`**: 클릭 시 `onNavigate('WEB-CLNT-MYP-010100')` → `WebClntMyp010101Modal` (`WEB-CLNT-MYP-010101`) 호출
  - **`청소 대상 건물`**: 클릭 시 `onNavigate('WEB-CLNT-MYP-010102')` → `WebClntMyp010102Modal` (`WEB-CLNT-MYP-010102`) 호출

## 3. 변경 이력
- `2026-12-10`: 상단 GNB `내 정보` 메뉴를 `회원 정보`로 변경하고 하위 메뉴(`내 정보`, `청소 대상 건물`) 및 `WEB-CLNT-MYP-010102` 모달 분기 연결.
- `2026-12-11`: 상단 안내 문구를 3줄(1:1 단독 선착순 매칭 안내 + 이용자·시공사 책임 정산 + 플랫폼 운영사 정산 미관여 안내)로 수정.
