# WEB-ADMN-SYS-010100 (관리자 공통 코드 및 계층형 분류 코드 관리)

## 1. 화면 개요
- **화면 ID**: `WEB-ADMN-SYS-010100`
- **한글 화면명**: 공통 코드 및 계층형 분류 코드 관리
- **프론트엔드 경로**: `SseulDakGo_Web/Admin/frontend/WEB-ADMN-SYS-010100/index.jsx`
- **백엔드 경로**: `SseulDakGo_Web/Admin/backend/api_WEB_ADMN_SYS_010100/route.js`
- **관리자 콘솔 연결**: `SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010000/index.jsx` (`WebAdmnCom010000` > 공통 정보 관리 > 공통 코드 관리)

## 2. 1:1 백엔드 API 명세 (`/api/admn/sys/010100`)
- **`GET /api/admn/sys/010100`**
  - Query: `groupKeyword`, `groupUseYn`, `selectedGrpId`, `detailKeyword`, `detailUseYn`, `parentCode`
  - Response: `summary`(전체/활성 그룹 수, 전체/활성 상세 코드 수), `groups`, `selectedGroup`, `details`(계층 트리 정렬 및 `CODE_LVL` 포함)
- **`POST /api/admn/sys/010100`**
  - `mode: 'CREATE_GROUP'`: `TB_COM_CODE_GRP` 신규 그룹 등록 (`GRP_CD` 중복 검사)
  - `mode: 'CREATE_DETAIL'`: `TB_COM_CODE` 신규 상세 코드 등록 (`GRP_CD + COM_CD` 중복 검사)
- **`PUT /api/admn/sys/010100`**
  - `mode: 'UPDATE_GROUP'`: `TB_COM_CODE_GRP` 그룹명, 사용여부, 비고 수정
  - `mode: 'UPDATE_DETAIL'`: `TB_COM_CODE` 코드명, 상위코드(`PARENT_COM_CD`), 속성값(`ATTR_VAL1`~`2`), 정렬순서, 사용여부 수정
- **`DELETE /api/admn/sys/010100`**
  - `targetType: 'GROUP' | 'DETAIL'`, `grpId`, `codeId`, `cascade`
  - 하위 코드가 존재하고 `cascade !== true`이면 HTTP `409` (`REQUIRE_CASCADE_CONFIRM`, `childCount`) 반환 후 사용자 확인 시 일괄 삭제

## 3. 사용 데이터베이스 테이블
- `TB_COM_CODE_GRP` (`GRP_CD`, `GRP_NM`, `USE_YN`, `RMK`, `REG_DT`, `MOD_DT`)
- `TB_COM_CODE` (`GRP_CD`, `COM_CD`, `COM_NM`, `PARENT_COM_CD`, `ATTR_VAL1`, `ATTR_VAL2`, `SORT_ORD`, `USE_YN`, `REG_DT`, `MOD_DT`)

## 4. 프론트엔드 구성
- **KPI 요약 바**: 전체/활성 코드 그룹 수 및 전체/활성 상세 코드 수 실시간 표시
- **좌측 코드 그룹 패널**: 그룹 검색, 사용여부 필터, 그룹 선택, 신규 등록/수정 모달, 연쇄 삭제 확인 모달
- **우측 계층형 상세 코드 패널**: 선택된 그룹 배지, 상세 코드 검색/필터, `CODE_LVL` 기반 들여쓰기 트리 표시, 신규 등록/수정 모달, 연쇄 삭제 확인 모달
