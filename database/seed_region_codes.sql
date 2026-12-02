-- ============================================================================
-- 쓸고닦고(SseulDakGo) 전국 17개 광역자치단체 및 시/군/구 공통 코드 시드 SQL
-- 대상 테이블: TB_COM_CODE_GRP, TB_COM_CODE
-- ============================================================================

INSERT IGNORE INTO TB_COM_CODE_GRP (GRP_CD, GRP_NM, USE_YN, RMK, REG_DT, REG_ID, MOD_DT, MOD_ID)
VALUES ('REGION_CD', '전국 시/도 및 시/군/구 지역코드', 'Y', '17개 광역자치단체 및 하위 시군구 계층 코드', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 1. 전국 17개 광역자치단체 (PARENT_COM_CD = NULL)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '11', '서울특별시', NULL, 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26', '부산광역시', NULL, 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27', '대구광역시', NULL, 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28', '인천광역시', NULL, 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '29', '광주광역시', NULL, 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '30', '대전광역시', NULL, 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '31', '울산광역시', NULL, 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '36', '세종특별자치시', NULL, 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41', '경기도', NULL, 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51', '강원특별자치도', NULL, 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43', '충청북도', NULL, 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44', '충청남도', NULL, 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52', '전북특별자치도', NULL, 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46', '전라남도', NULL, 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47', '경상북도', NULL, 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48', '경상남도', NULL, 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '50', '제주특별자치도', NULL, 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 2. [11] 서울특별시 (25개 구)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '11110', '종로구', '11', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11140', '중구', '11', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11170', '용산구', '11', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11200', '성동구', '11', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11215', '광진구', '11', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11230', '동대문구', '11', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11260', '중랑구', '11', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11290', '성북구', '11', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11305', '강북구', '11', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11320', '도봉구', '11', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11350', '노원구', '11', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11380', '은평구', '11', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11410', '서대문구', '11', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11440', '마포구', '11', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11470', '양천구', '11', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11500', '강서구', '11', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11530', '구로구', '11', 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11545', '금천구', '11', 18, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11560', '영등포구', '11', 19, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11590', '동작구', '11', 20, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11620', '관악구', '11', 21, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11650', '서초구', '11', 22, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11680', '강남구', '11', 23, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11710', '송파구', '11', 24, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '11740', '강동구', '11', 25, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 3. [26] 부산광역시 (16개 구/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '26110', '중구', '26', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26140', '서구', '26', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26170', '동구', '26', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26200', '영도구', '26', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26230', '부산진구', '26', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26260', '동래구', '26', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26290', '남구', '26', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26320', '북구', '26', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26350', '해운대구', '26', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26380', '사하구', '26', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26410', '금정구', '26', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26440', '강서구', '26', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26470', '연제구', '26', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26500', '수영구', '26', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26530', '사상구', '26', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '26710', '기장군', '26', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 4. [27] 대구광역시 (9개 구/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '27110', '중구', '27', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27140', '동구', '27', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27170', '서구', '27', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27200', '남구', '27', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27230', '북구', '27', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27260', '수성구', '27', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27290', '달서구', '27', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27710', '달성군', '27', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '27720', '군위군', '27', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 5. [28] 인천광역시 (10개 구/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '28110', '중구', '28', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28140', '동구', '28', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28177', '미추홀구', '28', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28185', '연수구', '28', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28200', '남동구', '28', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28237', '부평구', '28', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28245', '계양구', '28', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28260', '서구', '28', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28710', '강화군', '28', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '28720', '옹진군', '28', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 6. [29] 광주광역시 (5개 구)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '29110', '동구', '29', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '29140', '서구', '29', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '29155', '남구', '29', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '29170', '북구', '29', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '29200', '광산구', '29', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 7. [30] 대전광역시 (5개 구)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '30110', '동구', '30', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '30140', '중구', '30', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '30170', '서구', '30', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '30200', '유성구', '30', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '30230', '대덕구', '30', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 8. [31] 울산광역시 (5개 구/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '31110', '중구', '31', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '31140', '남구', '31', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '31170', '동구', '31', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '31200', '북구', '31', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '31710', '울주군', '31', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 9. [36] 세종특별자치시 (1개 시)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '36110', '세종시', '36', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 10. [41] 경기도 (31개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '41110', '수원시', '41', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41130', '성남시', '41', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41150', '의정부시', '41', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41170', '안양시', '41', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41190', '부천시', '41', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41210', '광명시', '41', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41220', '평택시', '41', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41250', '동두천시', '41', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41270', '안산시', '41', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41280', '고양시', '41', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41290', '과천시', '41', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41310', '구리시', '41', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41360', '남양주시', '41', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41370', '오산시', '41', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41390', '시흥시', '41', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41410', '군포시', '41', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41430', '의왕시', '41', 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41450', '하남시', '41', 18, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41460', '용인시', '41', 19, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41480', '파주시', '41', 20, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41500', '이천시', '41', 21, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41550', '안성시', '41', 22, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41570', '김포시', '41', 23, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41590', '화성시', '41', 24, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41610', '광주시', '41', 25, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41630', '양주시', '41', 26, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41650', '포천시', '41', 27, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41670', '여주시', '41', 28, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41800', '연천군', '41', 29, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41820', '가평군', '41', 30, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '41830', '양평군', '41', 31, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 11. [51] 강원특별자치도 (18개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '51110', '춘천시', '51', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51130', '원주시', '51', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51150', '강릉시', '51', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51170', '동해시', '51', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51190', '태백시', '51', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51210', '속초시', '51', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51230', '삼척시', '51', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51720', '홍천군', '51', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51730', '횡성군', '51', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51750', '영월군', '51', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51760', '평창군', '51', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51770', '정선군', '51', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51780', '철원군', '51', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51790', '화천군', '51', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51800', '양구군', '51', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51810', '인제군', '51', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51820', '고성군', '51', 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '51830', '양양군', '51', 18, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 12. [43] 충청북도 (11개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '43110', '청주시', '43', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43130', '충주시', '43', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43150', '제천시', '43', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43720', '보은군', '43', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43730', '옥천군', '43', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43740', '영동군', '43', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43745', '증평군', '43', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43750', '진천군', '43', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43760', '괴산군', '43', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43770', '음성군', '43', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '43800', '단양군', '43', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 13. [44] 충청남도 (15개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '44130', '천안시', '44', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44150', '공주시', '44', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44180', '보령시', '44', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44200', '아산시', '44', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44210', '서산시', '44', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44230', '논산시', '44', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44250', '계룡시', '44', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44270', '당진시', '44', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44710', '금산군', '44', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44760', '부여군', '44', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44770', '서천군', '44', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44790', '청양군', '44', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44800', '홍성군', '44', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44810', '예산군', '44', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '44825', '태안군', '44', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 14. [52] 전북특별자치도 (14개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '52110', '전주시', '52', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52130', '군산시', '52', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52140', '익산시', '52', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52180', '정읍시', '52', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52190', '남원시', '52', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52210', '김제시', '52', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52710', '완주군', '52', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52720', '진안군', '52', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52730', '무주군', '52', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52740', '장수군', '52', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52750', '임실군', '52', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52770', '순창군', '52', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52790', '고창군', '52', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '52800', '부안군', '52', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 15. [46] 전라남도 (22개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '46110', '목포시', '46', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46130', '여수시', '46', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46150', '순천시', '46', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46170', '나주시', '46', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46230', '광양시', '46', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46710', '담양군', '46', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46720', '곡성군', '46', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46730', '구례군', '46', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46770', '고흥군', '46', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46780', '보성군', '46', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46790', '화순군', '46', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46800', '장흥군', '46', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46810', '강진군', '46', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46820', '해남군', '46', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46830', '영암군', '46', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46840', '무안군', '46', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46860', '함평군', '46', 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46870', '영광군', '46', 18, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46880', '장성군', '46', 19, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46890', '완도군', '46', 20, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46900', '진도군', '46', 21, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '46910', '신안군', '46', 22, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 16. [47] 경상북도 (22개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '47110', '포항시', '47', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47130', '경주시', '47', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47150', '김천시', '47', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47170', '안동시', '47', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47190', '구미시', '47', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47210', '영주시', '47', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47230', '영천시', '47', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47250', '상주시', '47', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47280', '문경시', '47', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47290', '경산시', '47', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47730', '의성군', '47', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47750', '청송군', '47', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47760', '영양군', '47', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47770', '영덕군', '47', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47820', '청도군', '47', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47830', '고령군', '47', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47840', '성주군', '47', 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47850', '칠곡군', '47', 18, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47900', '예천군', '47', 19, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47920', '봉화군', '47', 20, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47930', '울진군', '47', 21, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '47940', '울릉군', '47', 22, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 17. [48] 경상남도 (18개 시/군)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '48120', '창원시', '48', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48170', '진주시', '48', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48220', '통영시', '48', 3, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48240', '사천시', '48', 4, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48250', '김해시', '48', 5, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48270', '밀양시', '48', 6, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48310', '거제시', '48', 7, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48330', '양산시', '48', 8, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48720', '의령군', '48', 9, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48730', '함안군', '48', 10, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48740', '창녕군', '48', 11, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48820', '고성군', '48', 12, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48840', '남해군', '48', 13, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48850', '하동군', '48', 14, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48860', '산청군', '48', 15, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48870', '함양군', '48', 16, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48880', '거창군', '48', 17, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '48890', '합천군', '48', 18, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');

-- 18. [50] 제주특별자치도 (2개 시)
INSERT IGNORE INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID) VALUES
('REGION_CD', '50110', '제주시', '50', 1, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN'),
('REGION_CD', '50130', '서귀포시', '50', 2, 'Y', NOW(), 'ADMIN', NOW(), 'ADMIN');
