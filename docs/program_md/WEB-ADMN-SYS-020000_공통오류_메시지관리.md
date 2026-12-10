# 프로그램 분석 결과 명세서: WEB-ADMN-SYS-020000 (공통·오류 메시지 관리)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-ADMN-SYS-020000` (Main 페이지) / 대칭 APP ID: `APP-ADMN-SYS-020000`
- **프론트엔드 경로**: `SseulDakGo_Web/Admin/frontend/WEB-ADMN-SYS-020000/index.jsx` (`WebAdmnSys020000`)
- **1:1 독립 백엔드 경로**: `SseulDakGo_Web/Admin/backend/api_WEB_ADMN_SYS_020000/route.js` (`GET/POST/PUT/DELETE /api/admn/sys/020000`)
- **메뉴 연동**: `WEB-ADMN-COM-010000` → `"공통 정보 관리"` → `"상품 정보 관리"` 아래 `"공통·오류 메시지 관리"`

---

## 2. REST API 및 DB DML 명세 (`TB_COM_MSG` 단독 CRUD)
- **`GET /api/admn/sys/020000`**: `TB_COM_MSG` (`MSG_TYPE_CD`, `DOMAIN_CD`, `USE_YN`, `keyword` 필터)
- **`POST /api/admn/sys/020000`**: `INSERT INTO TB_COM_MSG`
- **`PUT /api/admn/sys/020000`**: `UPDATE TB_COM_MSG ... WHERE MSG_CD = ?`
- **`DELETE /api/admn/sys/020000`**: `UPDATE TB_COM_MSG SET USE_YN = 'N', MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP WHERE MSG_CD = ?` (논리 삭제)
