# 프로그램 분석 결과 명세서: WEB-SRVC-MYP-020200 (직원/팀 관리)

## 1. 아키텍처 개요
- **화면 ID**: `WEB-SRVC-MYP-020200` (메인 페이지)
- **프론트엔드 경로**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`WebSrvcMyp020200`)
- **백엔드 API**: `preview/server.js` (`/api/srvc/myp/020200/team`)

---

## 2. 수정 및 보완 내역
1. **시공사 팀 만들기 탭 UI 외곽선**:
   - `"팀 정보 수정"` 외곽 큰 사각형, 내부 입력 항목(`팀명`, `지휘 팀장 선택`, `주력 분야 및 팀 설명`), `"팀원 다중 선택"` 외곽 큰 사각형, `"등록된 시공 팀 목록"` 외곽 큰 사각형 모두 **`border-2 border-[#003d9b]`(2px 굵은 파랑색)** 적용
2. **타 팀 소속 직원 중복 선택 차단**:
   - `지휘 팀장 선택` 드롭다운 및 `팀원 다중 선택` 명부에서 이미 다른 팀(`st.TEAM_NO && st.TEAM_NO !== editingTeamNo`)에 소속된 직원은 `disabled` 및 비활성 스타일(`opacity-50 cursor-not-allowed`)로 선택 불가 처리
3. **백엔드 `TB_SERVICE_STAFF.TEAM_NO` 연동**:
   - 신규 직원 등록 시 `TEAM_NO = NULL` 유지, `"신규 팀 등록 완료"`(`POST`) 및 `"팀 정보 수정 완료"`(`PUT`) 시 배정/제외된 직원의 `TB_SERVICE_STAFF.TEAM_NO`를 즉시 `UPDATE`
