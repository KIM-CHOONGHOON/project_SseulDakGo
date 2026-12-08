# 프로그램 분석 결과 명세서: WEB-SRVC-COM-010200 (청소용역 요청 상세 조회 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-COM-010200` (모달) / 대칭 APP ID: `APP-SRVC-COM-010200`
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js` (`GET /api/srvc/com/010200`)

---

## 2. 수정 및 보완 내역
1. **희망 작업 시간대 정합성 (`workTimeSlot` 필드 추가)**:
   - `WebSrvcCom010200Body` 프론트엔드가 참조하는 `scheduleAndLocation.workTimeSlot` 필드를 백엔드 응답에 추가하여 DB `TB_ORDER_DTL.WORK_TIME_SLOT`(`MORNING`/`AFTERNOON`/`FLEXIBLE`)과 100% 일치해 표시되도록 수정.
2. **서비스 기본 주소 마스킹**: `TB_ORDER_MSTR.ADDR_TEXT`에서 **"시/군/구"**까지만 추출해 반환.
3. **이용자 현장 요청사항 메모**: 목업 데이터 없이 `TB_ORDER_MSTR.DETAIL_REQ_NOTE`만 반환.
