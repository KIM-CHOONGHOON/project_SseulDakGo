# 프로그램 분석 결과 명세서: WEB-SRVC-COM-010300 (청소 요청 푸시 알림 모달)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-COM-010300` (모달) / 대칭 APP ID: `APP-SRVC-COM-010300`
- **호출 위치**: 시공사 파트너 대시보드(`WEB-SRVC-COM-010000`) 상단 헤더(`WebSrvcCom010002Header`) 종 아이콘 클릭
- **프론트엔드 경로**: `SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010300/index.jsx`
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010300/route.js`

---

## 2. 핵심 규칙 및 섹션별 구현 명세
1. **상단 섹션 (헤더/타이틀)**:
   - 화면 ID 배지(`WEB-SRVC-COM-010300`), 한글 제목 `"청소 요청 푸시 알림"`, `"미확인 N건"` 배지, 우측 상단 `X` 닫기 버튼 출력
2. **중단 섹션 (스크롤 목록 & 청약하기 연동)**:
   - `overflow-y-auto` 스크롤 목록으로 전체 미확인 푸시 알림 조회
   - 카드당 5개 항목(청소유형, 청소요청 비용, 청소일자, 오전/오후, 시/군/구 주소)만 출력
   - 우측 끝 `"청약하기"` 버튼 클릭 시 `PATCH /api/srvc/com/010300` 호출 후 모달을 닫고 `WEB-SRVC-QOT-010100` 청약 신청 모달을 호출하며 헤더 종 아이콘 건수 즉시 갱신
3. **하단 섹션 (액션 버튼)**:
   - `"닫기"` 버튼 클릭 시에만 닫히며, 모달 외부(백드롭) 클릭 시 닫히지 않음

---

## 3. REST API 및 DB DML 교차 검증 명세

| 구분 | Method & Endpoint | Request | Response | 연동 테이블 및 DML |
| :--- | :--- | :--- | :--- | :--- |
| 목록/건수 조회 | `GET /api/srvc/com/010300` | `?userNo={USER_NO}` | `{ success, unreadCount, items: [{ notiSeq, orderNo, cleanTypeCd, cleanTypeNm, totalOrderAmt, hopeWorkDt, hopeTimeNm, regionAddr }] }` | `TB_USER_NOTIFICATION` (`USER_NO`, `NOTI_TYPE_CD='ORDER'`, `READ_YN='N'`) LEFT JOIN `TB_ORDER_MSTR`, `TB_ORDER_DTL` |
| 청약하기 제외 처리 | `PATCH /api/srvc/com/010300` | `{ notiSeq, userNo }` | `{ success, notiSeq, affectedRows, unreadCount }` | `UPDATE TB_USER_NOTIFICATION SET READ_YN='Y', READ_DT=CURRENT_TIMESTAMP, MOD_ID=?, MOD_DT=CURRENT_TIMESTAMP WHERE NOTI_SEQ=? AND USER_NO=?` |
