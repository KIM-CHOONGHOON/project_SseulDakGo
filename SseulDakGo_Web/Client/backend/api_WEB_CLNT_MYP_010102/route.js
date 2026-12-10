/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-MYP-010102 (건물 및 객실 관리 모달)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010102/route.js
 * 엔드포인트: GET / POST / PUT / DELETE /api/clnt/myp/010102
 * ============================================================================
 */
import { executeQuery, executeTransaction } from '../../../../lib/db.js';

export async function processWebClntMyp010102Get(query = {}) {
  const userNo = String(query.userNo || '').trim();
  if (!userNo) {
    return {
      status: 400,
      body: { success: false, message: '사용자 번호(userNo)가 필요합니다.' },
    };
  }

  try {
    const buildings = await executeQuery(
      `SELECT BLDG_NO, USER_NO, ZIP_CD, ROAD_ADDR, DETAIL_ADDR, MAIN_ADDR_YN, REG_DT
         FROM TB_CLIENT_BUILDING
        WHERE USER_NO = ? AND USE_YN = 'Y'
        ORDER BY MAIN_ADDR_YN DESC, REG_DT DESC`,
      [userNo]
    );

    const rooms = await executeQuery(
      `SELECT R.ROOM_NO, R.BLDG_NO, R.ROOM_NM, R.PYEONG_STRUCT, R.ROOM_CNT, R.BATH_CNT
         FROM TB_CLIENT_BUILDING_ROOM R
        INNER JOIN TB_CLIENT_BUILDING B ON R.BLDG_NO = B.BLDG_NO
        WHERE B.USER_NO = ? AND B.USE_YN = 'Y' AND R.USE_YN = 'Y'
        ORDER BY R.ROOM_NO ASC`,
      [userNo]
    );

    const data = (buildings || []).map((b) => ({
      ...b,
      rooms: (rooms || []).filter((r) => r.BLDG_NO === b.BLDG_NO),
    }));

    return { status: 200, body: { success: true, data } };
  } catch (error) {
    console.error('❌ WEB-CLNT-MYP-010102 GET Error:', error);
    return {
      status: 500,
      body: { success: false, message: error?.message || '건물 및 객실 목록 조회 중 오류가 발생했습니다.' },
    };
  }
}

export async function processWebClntMyp010102Post(payload = {}) {
  const userNo = String(payload.userNo || '').trim();
  const zipCd = String(payload.zipCd || '').trim();
  const roadAddr = String(payload.roadAddr || '').trim();
  const detailAddr = String(payload.detailAddr || '').trim();
  const mainAddrYn = payload.mainAddrYn === 'Y' ? 'Y' : 'N';
  const rooms = Array.isArray(payload.rooms) ? payload.rooms : [];

  if (!userNo || !roadAddr) {
    return {
      status: 400,
      body: { success: false, message: '필수 입력 항목(userNo, roadAddr)을 확인해 주세요.' },
    };
  }

  try {
    const bldgNo = await executeTransaction(async (conn) => {
      if (mainAddrYn === 'Y') {
        await conn.execute(
          `UPDATE TB_CLIENT_BUILDING
              SET MAIN_ADDR_YN = 'N', MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP
            WHERE USER_NO = ? AND USE_YN = 'Y'`,
          [userNo, userNo]
        );
      }

      const [maxRows] = await conn.execute(`SELECT MAX(BLDG_NO) AS maxNo FROM TB_CLIENT_BUILDING`);
      const maxNo = maxRows?.[0]?.maxNo || '';
      const nextSeq = maxNo ? parseInt(String(maxNo).slice(-5), 10) + 1 : 1;
      const ym = new Date().toISOString().slice(0, 7).replace('-', '');
      const newBldgNo = `BLD${ym}${String(nextSeq).padStart(5, '0')}`;

      await conn.execute(
        `INSERT INTO TB_CLIENT_BUILDING
           (BLDG_NO, USER_NO, ZIP_CD, ROAD_ADDR, DETAIL_ADDR, MAIN_ADDR_YN, USE_YN, REG_ID, MOD_ID)
         VALUES (?, ?, ?, ?, ?, ?, 'Y', ?, ?)`,
        [newBldgNo, userNo, zipCd, roadAddr, detailAddr, mainAddrYn, userNo, userNo]
      );

      for (let i = 0; i < rooms.length; i++) {
        const r = rooms[i] || {};
        const roomNo = `${newBldgNo}_R${String(i + 1).padStart(3, '0')}`;
        await conn.execute(
          `INSERT INTO TB_CLIENT_BUILDING_ROOM
             (ROOM_NO, BLDG_NO, ROOM_NM, PYEONG_STRUCT, ROOM_CNT, BATH_CNT, USE_YN, REG_ID, MOD_ID)
           VALUES (?, ?, ?, ?, ?, ?, 'Y', ?, ?)`,
          [
            roomNo,
            newBldgNo,
            String(r.roomNumber || '').trim(),
            String(r.pyeongStruct || '').trim(),
            Number(r.roomCnt) || 1,
            Number(r.bathCnt) || 1,
            userNo,
            userNo,
          ]
        );
      }

      return newBldgNo;
    });

    return { status: 200, body: { success: true, bldgNo } };
  } catch (error) {
    console.error('❌ WEB-CLNT-MYP-010102 POST Error:', error);
    return {
      status: 500,
      body: { success: false, message: error?.message || '건물 및 객실 등록 중 오류가 발생했습니다.' },
    };
  }
}

export async function processWebClntMyp010102Put(payload = {}) {
  const bldgNo = String(payload.bldgNo || '').trim();
  const userNo = String(payload.userNo || '').trim();
  const zipCd = String(payload.zipCd || '').trim();
  const roadAddr = String(payload.roadAddr || '').trim();
  const detailAddr = String(payload.detailAddr || '').trim();
  const mainAddrYn = payload.mainAddrYn === 'Y' ? 'Y' : 'N';
  const rooms = Array.isArray(payload.rooms) ? payload.rooms : [];

  if (!bldgNo || !userNo) {
    return {
      status: 400,
      body: { success: false, message: '건물 번호(bldgNo)와 사용자 번호(userNo)가 필요합니다.' },
    };
  }

  try {
    await executeTransaction(async (conn) => {
      if (mainAddrYn === 'Y') {
        await conn.execute(
          `UPDATE TB_CLIENT_BUILDING
              SET MAIN_ADDR_YN = 'N', MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP
            WHERE USER_NO = ? AND USE_YN = 'Y'`,
          [userNo, userNo]
        );
      }

      await conn.execute(
        `UPDATE TB_CLIENT_BUILDING
            SET ZIP_CD = ?, ROAD_ADDR = ?, DETAIL_ADDR = ?, MAIN_ADDR_YN = ?, MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP
          WHERE BLDG_NO = ? AND USER_NO = ?`,
        [zipCd, roadAddr, detailAddr, mainAddrYn, userNo, bldgNo, userNo]
      );

      await conn.execute(
        `UPDATE TB_CLIENT_BUILDING_ROOM
            SET USE_YN = 'N', MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP
          WHERE BLDG_NO = ?`,
        [userNo, bldgNo]
      );

      const stamp = String(Date.now()).slice(-4);
      for (let i = 0; i < rooms.length; i++) {
        const r = rooms[i] || {};
        const roomNo = `${bldgNo}_R${stamp}${String(i + 1).padStart(2, '0')}`;
        await conn.execute(
          `INSERT INTO TB_CLIENT_BUILDING_ROOM
             (ROOM_NO, BLDG_NO, ROOM_NM, PYEONG_STRUCT, ROOM_CNT, BATH_CNT, USE_YN, REG_ID, MOD_ID)
           VALUES (?, ?, ?, ?, ?, ?, 'Y', ?, ?)`,
          [
            roomNo,
            bldgNo,
            String(r.roomNumber || '').trim(),
            String(r.pyeongStruct || '').trim(),
            Number(r.roomCnt) || 1,
            Number(r.bathCnt) || 1,
            userNo,
            userNo,
          ]
        );
      }
    });

    return { status: 200, body: { success: true } };
  } catch (error) {
    console.error('❌ WEB-CLNT-MYP-010102 PUT Error:', error);
    return {
      status: 500,
      body: { success: false, message: error?.message || '건물 및 객실 수정 중 오류가 발생했습니다.' },
    };
  }
}

export async function processWebClntMyp010102Delete(query = {}) {
  const bldgNo = String(query.bldgNo || '').trim();
  const userNo = String(query.userNo || '').trim();

  if (!bldgNo || !userNo) {
    return {
      status: 400,
      body: { success: false, message: '건물 번호(bldgNo)와 사용자 번호(userNo)가 필요합니다.' },
    };
  }

  try {
    await executeTransaction(async (conn) => {
      await conn.execute(
        `UPDATE TB_CLIENT_BUILDING_ROOM
            SET USE_YN = 'N', MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP
          WHERE BLDG_NO = ?`,
        [userNo, bldgNo]
      );
      await conn.execute(
        `UPDATE TB_CLIENT_BUILDING
            SET USE_YN = 'N', MAIN_ADDR_YN = 'N', MOD_ID = ?, MOD_DT = CURRENT_TIMESTAMP
          WHERE BLDG_NO = ? AND USER_NO = ?`,
        [userNo, bldgNo, userNo]
      );
    });

    return { status: 200, body: { success: true } };
  } catch (error) {
    console.error('❌ WEB-CLNT-MYP-010102 DELETE Error:', error);
    return {
      status: 500,
      body: { success: false, message: error?.message || '건물 및 객실 삭제 중 오류가 발생했습니다.' },
    };
  }
}
