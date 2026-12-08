# 프로그램 분석 결과 명세서: WEB-SRVC-COM-010000 (시공사 파트너 메인 대시보드)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-COM-010000` (메인 페이지) / 대칭 APP ID: `APP-SRVC-COM-010000`
- **프론트엔드 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx`
- **백엔드 API**: `GET /api/srvc/com/010000` (`preview/server.js`)

---

## 2. 수정 및 보완 내역
1. **1. 통합 시공·청약 공정 관리**:
   - `청약대기` 목록 우측 `"상세조회"` 버튼 클릭 시 `setDetailOrderNo(item.orderNo || item.id)` 안전 폴백 적용으로 `WEB-SRVC-COM-010200` 모달(`WebSrvcCom010200Body`) 정상 호출 보장
   - `청약대기` 목록 우측 `"청약하기"` 버튼 클릭 시 `WEB-SRVC-QOT-010100` 모달 호출
   - `TB_ORDER_MSTR.ORDER_STATUS` 및 `TB_QUOTE_APPLY.APPLY_STAT_CD` 기준 3개 탭 조회
2. **2. 내 활동 내역**:
   - `"청약하기"` 버튼 삭제, `M.ORDER_STATUS` / `Q.APPLY_STAT_CD` 조건 유지
