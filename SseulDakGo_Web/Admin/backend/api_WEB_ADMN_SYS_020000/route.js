/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-ADMN-SYS-020000 (공통·오류 메시지 관리)
 * 파일 경로: SseulDakGo_Web/Admin/backend/api_WEB_ADMN_SYS_020000/route.js
 * 엔드포인트: GET / POST / PUT / DELETE /api/admn/sys/020000
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

export async function handleGetAdmnSys020000(query = {}) {
  const msgTypeCd = String(query.msgTypeCd || '').trim().toUpperCase();
  const domainCd = String(query.domainCd || '').trim().toUpperCase();
  const useYn = String(query.useYn || '').trim().toUpperCase();
  const keyword = String(query.keyword || '').trim();

  try {
    let sql = `
      SELECT MSG_CD,
             MSG_TYPE_CD,
             DOMAIN_CD,
             MSG_TITLE,
             MSG_TEXT,
             USE_YN,
             REG_ID,
             DATE_FORMAT(REG_DT, '%Y-%m-%d %H:%i') AS REG_DT_FMT,
             MOD_ID,
             DATE_FORMAT(MOD_DT, '%Y-%m-%d %H:%i') AS MOD_DT_FMT
        FROM TB_COM_MSG
       WHERE 1 = 1
    `;
    const params = [];

    if (msgTypeCd) {
      sql += ' AND MSG_TYPE_CD = ?';
      params.push(msgTypeCd);
    }
    if (domainCd) {
      sql += ' AND DOMAIN_CD = ?';
      params.push(domainCd);
    }
    if (useYn === 'Y' || useYn === 'N') {
      sql += ' AND USE_YN = ?';
      params.push(useYn);
    }
    if (keyword) {
      sql += ' AND (MSG_CD LIKE ? OR MSG_TITLE LIKE ? OR MSG_TEXT LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }
    sql += ' ORDER BY MOD_DT DESC, MSG_CD ASC';

    const rows = await executeQuery(sql, params);
    return {
      status: 200,
      body: {
        success: true,
        items: rows || [],
      },
    };
  } catch (err) {
    console.error('[WEB-ADMN-SYS-020000 GET] 조회 오류:', err);
    return {
      status: 500,
      body: { success: false, message: '공통 메시지 목록을 조회하지 못했습니다.' },
    };
  }
}

export async function handlePostAdmnSys020000(body = {}) {
  const msgCd = String(body.MSG_CD || '').trim().toUpperCase();
  const msgTypeCd = String(body.MSG_TYPE_CD || 'INF').trim().toUpperCase();
  const domainCd = String(body.DOMAIN_CD || 'COM').trim().toUpperCase();
  const msgTitle = String(body.MSG_TITLE || '').trim();
  const msgText = String(body.MSG_TEXT || '').trim();
  const useYn = String(body.USE_YN || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';
  const adminId = String(body.adminId || 'A20261000001').trim();

  if (!msgCd || !msgText) {
    return {
      status: 400,
      body: { success: false, message: '메시지 코드와 출력 메시지 본문은 필수입니다.' },
    };
  }

  try {
    await executeQuery(
      `INSERT INTO TB_COM_MSG (MSG_CD, MSG_TYPE_CD, DOMAIN_CD, MSG_TITLE, MSG_TEXT, USE_YN, REG_ID, MOD_ID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [msgCd, msgTypeCd, domainCd, msgTitle || null, msgText, useYn, adminId, adminId]
    );
    return { status: 200, body: { success: true, msgCd: 'MSG_SUC_COM_00001', msgTypeCd: 'SUC', message: '신규 메시지가 등록되었습니다.' } };
  } catch (err) {
    console.error('[WEB-ADMN-SYS-020000 POST] 등록 오류:', err);
    return { status: 500, body: { success: false, message: err?.message || '메시지 등록 중 오류가 발생했습니다.' } };
  }
}

export async function handlePutAdmnSys020000(body = {}) {
  const msgCd = String(body.MSG_CD || '').trim().toUpperCase();
  const msgTypeCd = String(body.MSG_TYPE_CD || 'INF').trim().toUpperCase();
  const domainCd = String(body.DOMAIN_CD || 'COM').trim().toUpperCase();
  const msgTitle = String(body.MSG_TITLE || '').trim();
  const msgText = String(body.MSG_TEXT || '').trim();
  const useYn = String(body.USE_YN || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';
  const adminId = String(body.adminId || 'A20261000001').trim();

  if (!msgCd || !msgText) {
    return {
      status: 400,
      body: { success: false, message: '메시지 코드와 출력 메시지 본문은 필수입니다.' },
    };
  }

  try {
    await executeQuery(
      `UPDATE TB_COM_MSG
          SET MSG_TYPE_CD = ?,
              DOMAIN_CD   = ?,
              MSG_TITLE   = ?,
              MSG_TEXT    = ?,
              USE_YN      = ?,
              MOD_ID      = ?,
              MOD_DT      = CURRENT_TIMESTAMP
        WHERE MSG_CD = ?`,
      [msgTypeCd, domainCd, msgTitle || null, msgText, useYn, adminId, msgCd]
    );
    return { status: 200, body: { success: true, msgCd: 'MSG_SUC_COM_00002', msgTypeCd: 'SUC', message: '메시지가 수정되었습니다.' } };
  } catch (err) {
    console.error('[WEB-ADMN-SYS-020000 PUT] 수정 오류:', err);
    return { status: 500, body: { success: false, message: '메시지 수정 중 오류가 발생했습니다.' } };
  }
}

export async function handleDeleteAdmnSys020000(query = {}) {
  const msgCd = String(query.msgCd || query.MSG_CD || '').trim().toUpperCase();
  const adminId = String(query.adminId || 'A20261000001').trim();
  if (!msgCd) {
    return { status: 400, body: { success: false, message: '삭제할 메시지 코드가 누락되었습니다.' } };
  }

  try {
    await executeQuery(
      `UPDATE TB_COM_MSG
          SET USE_YN = 'N',
              MOD_ID = ?,
              MOD_DT = CURRENT_TIMESTAMP
        WHERE MSG_CD = ?`,
      [adminId, msgCd]
    );
    return { status: 200, body: { success: true, msgCd: 'MSG_SUC_COM_00003', msgTypeCd: 'SUC', message: '메시지가 미사용(논리 삭제) 처리되었습니다.' } };
  } catch (err) {
    console.error('[WEB-ADMN-SYS-020000 DELETE] 삭제 오류:', err);
    return { status: 500, body: { success: false, message: '메시지 삭제 중 오류가 발생했습니다.' } };
  }
}
