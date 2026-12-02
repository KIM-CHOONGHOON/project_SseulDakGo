/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-ADMN-SYS-010100 (공통 코드 및 계층형 분류 코드 관리)
 * 파일 경로: SseulDakGo_Web/Admin/backend/api_WEB_ADMN_SYS_010100/route.js
 * 엔드포인트: GET / POST / PUT / DELETE /api/admn/sys/010100
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

function buildHierarchyDetails(rows, parentFilter = '') {
  const byCode = new Map();
  for (const r of rows) {
    byCode.set(r.COM_CD, { ...r });
  }
  const calcLevel = (row, visited = new Set()) => {
    if (!row.PARENT_COM_CD || !byCode.has(row.PARENT_COM_CD) || visited.has(row.COM_CD)) return 1;
    visited.add(row.COM_CD);
    return 1 + calcLevel(byCode.get(row.PARENT_COM_CD), visited);
  };
  const enriched = rows.map((r) => ({
    ...r,
    CODE_LVL: calcLevel(r),
  }));

  // 계층 트리 순서 정렬 (부모 바로 아래 자식 배치)
  const childrenMap = new Map();
  for (const r of enriched) {
    const pKey = r.PARENT_COM_CD && byCode.has(r.PARENT_COM_CD) ? r.PARENT_COM_CD : '__ROOT__';
    if (!childrenMap.has(pKey)) childrenMap.set(pKey, []);
    childrenMap.get(pKey).push(r);
  }
  const sortFn = (a, b) => (Number(a.SORT_ORD || 0) - Number(b.SORT_ORD || 0)) || String(a.COM_CD).localeCompare(String(b.COM_CD));
  for (const list of childrenMap.values()) list.sort(sortFn);

  const ordered = [];
  const walk = (parentKey) => {
    const list = childrenMap.get(parentKey) || [];
    for (const item of list) {
      ordered.push(item);
      walk(item.COM_CD);
    }
  };
  walk('__ROOT__');

  if (parentFilter) {
    return ordered.filter((r) => r.PARENT_COM_CD === parentFilter || r.COM_CD === parentFilter);
  }
  return ordered;
}

export async function handleGetAdmnSys010100(query = {}) {
  const groupKeyword = String(query.groupKeyword || '').trim();
  const groupUseYn = String(query.groupUseYn || 'ALL').trim().toUpperCase();
  const detailKeyword = String(query.detailKeyword || '').trim();
  const detailUseYn = String(query.detailUseYn || 'ALL').trim().toUpperCase();
  const parentCode = String(query.parentCode || '').trim();

  const [summaryGrp] = await executeQuery(
    `SELECT COUNT(*) AS totalGroups, SUM(CASE WHEN USE_YN = 'Y' THEN 1 ELSE 0 END) AS activeGroups FROM TB_COM_CODE_GRP`
  );
  const [summaryCode] = await executeQuery(
    `SELECT COUNT(*) AS totalCodes, SUM(CASE WHEN USE_YN = 'Y' THEN 1 ELSE 0 END) AS activeCodes FROM TB_COM_CODE`
  );

  const grpWhere = ['1=1'];
  const grpParams = [];
  if (groupKeyword) {
    grpWhere.push('(G.GRP_CD LIKE ? OR G.GRP_NM LIKE ?)');
    grpParams.push(`%${groupKeyword}%`, `%${groupKeyword}%`);
  }
  if (groupUseYn === 'Y' || groupUseYn === 'N') {
    grpWhere.push('G.USE_YN = ?');
    grpParams.push(groupUseYn);
  }

  const groups = await executeQuery(
    `SELECT G.GRP_CD, G.GRP_NM, G.USE_YN, G.RMK, G.REG_DT, G.MOD_DT,
            COUNT(C.COM_CD) AS CODE_CNT
       FROM TB_COM_CODE_GRP G
       LEFT JOIN TB_COM_CODE C ON G.GRP_CD = C.GRP_CD
      WHERE ${grpWhere.join(' AND ')}
      GROUP BY G.GRP_CD, G.GRP_NM, G.USE_YN, G.RMK, G.REG_DT, G.MOD_DT
      ORDER BY G.GRP_CD ASC`,
    grpParams
  );

  const requestedGrpId = String(query.selectedGrpId || '').trim();
  const selectedGroup =
    groups.find((g) => g.GRP_CD === requestedGrpId) ||
    groups[0] ||
    null;

  let details = [];
  if (selectedGroup) {
    const rawDetails = await executeQuery(
      `SELECT GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, ATTR_VAL1, ATTR_VAL2, SORT_ORD, USE_YN, REG_DT, MOD_DT
         FROM TB_COM_CODE
        WHERE GRP_CD = ?
        ORDER BY SORT_ORD ASC, COM_CD ASC`,
      [selectedGroup.GRP_CD]
    );
    let treeDetails = buildHierarchyDetails(rawDetails, parentCode);
    if (detailKeyword) {
      const kw = detailKeyword.toLowerCase();
      treeDetails = treeDetails.filter(
        (d) =>
          String(d.COM_CD || '').toLowerCase().includes(kw) ||
          String(d.COM_NM || '').toLowerCase().includes(kw)
      );
    }
    if (detailUseYn === 'Y' || detailUseYn === 'N') {
      treeDetails = treeDetails.filter((d) => d.USE_YN === detailUseYn);
    }
    details = treeDetails;
  }

  return {
    status: 200,
    body: {
      success: true,
      data: {
        summary: {
          totalGroups: Number(summaryGrp?.totalGroups || 0),
          activeGroups: Number(summaryGrp?.activeGroups || 0),
          totalCodes: Number(summaryCode?.totalCodes || 0),
          activeCodes: Number(summaryCode?.activeCodes || 0),
        },
        groups,
        selectedGroup,
        details,
      },
    },
  };
}

export async function handlePostAdmnSys010100(body = {}) {
  const mode = String(body.mode || '').trim();

  if (mode === 'CREATE_GROUP') {
    const grpCd = String(body.GRP_CD || '').trim().toUpperCase();
    const grpNm = String(body.GRP_NM || '').trim();
    const useYn = String(body.USE_YN || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';
    const rmk = String(body.RMK || '').trim();
    if (!grpCd || !grpNm) {
      return { status: 400, body: { success: false, message: '그룹 코드(GRP_CD)와 그룹명(GRP_NM)은 필수입니다.' } };
    }
    const existing = await executeQuery('SELECT GRP_CD FROM TB_COM_CODE_GRP WHERE GRP_CD = ?', [grpCd]);
    if (existing.length > 0) {
      return { status: 409, body: { success: false, message: `이미 존재하는 그룹 코드(${grpCd})입니다.` } };
    }
    await executeQuery(
      `INSERT INTO TB_COM_CODE_GRP (GRP_CD, GRP_NM, USE_YN, RMK, REG_DT, REG_ID, MOD_DT, MOD_ID)
       VALUES (?, ?, ?, ?, NOW(), 'ADMIN', NOW(), 'ADMIN')`,
      [grpCd, grpNm, useYn, rmk || null]
    );
    return { status: 201, body: { success: true, message: '코드 그룹이 등록되었습니다.', data: { GRP_CD: grpCd } } };
  }

  if (mode === 'CREATE_DETAIL') {
    const grpCd = String(body.GRP_CD || '').trim().toUpperCase();
    const comCd = String(body.COM_CD || '').trim().toUpperCase();
    const comNm = String(body.COM_NM || '').trim();
    const parentComCd = String(body.PARENT_COM_CD || '').trim().toUpperCase() || null;
    const attrVal1 = String(body.ATTR_VAL1 || '').trim() || null;
    const attrVal2 = String(body.ATTR_VAL2 || '').trim() || null;
    const sortOrd = Number(body.SORT_ORD || 1) || 1;
    const useYn = String(body.USE_YN || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';

    if (!grpCd || !comCd || !comNm) {
      return { status: 400, body: { success: false, message: '그룹 코드, 상세 코드, 코드명은 필수입니다.' } };
    }
    const existing = await executeQuery('SELECT COM_CD FROM TB_COM_CODE WHERE GRP_CD = ? AND COM_CD = ?', [grpCd, comCd]);
    if (existing.length > 0) {
      return { status: 409, body: { success: false, message: `이미 존재하는 상세 코드(${comCd})입니다.` } };
    }
    await executeQuery(
      `INSERT INTO TB_COM_CODE (GRP_CD, COM_CD, COM_NM, PARENT_COM_CD, ATTR_VAL1, ATTR_VAL2, SORT_ORD, USE_YN, REG_DT, REG_ID, MOD_DT, MOD_ID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'ADMIN', NOW(), 'ADMIN')`,
      [grpCd, comCd, comNm, parentComCd, attrVal1, attrVal2, sortOrd, useYn]
    );
    return { status: 201, body: { success: true, message: '상세 코드가 등록되었습니다.', data: { GRP_CD: grpCd, COM_CD: comCd } } };
  }

  return { status: 400, body: { success: false, message: '지원하지 않는 mode입니다.' } };
}

export async function handlePutAdmnSys010100(body = {}) {
  const mode = String(body.mode || '').trim();

  if (mode === 'UPDATE_GROUP') {
    const grpCd = String(body.GRP_CD || '').trim().toUpperCase();
    const grpNm = String(body.GRP_NM || '').trim();
    const useYn = String(body.USE_YN || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';
    const rmk = String(body.RMK || '').trim();
    if (!grpCd || !grpNm) {
      return { status: 400, body: { success: false, message: '그룹 코드와 그룹명은 필수입니다.' } };
    }
    await executeQuery(
      `UPDATE TB_COM_CODE_GRP SET GRP_NM = ?, USE_YN = ?, RMK = ?, MOD_DT = NOW(), MOD_ID = 'ADMIN' WHERE GRP_CD = ?`,
      [grpNm, useYn, rmk || null, grpCd]
    );
    return { status: 200, body: { success: true, message: '코드 그룹이 수정되었습니다.' } };
  }

  if (mode === 'UPDATE_DETAIL') {
    const grpCd = String(body.GRP_CD || '').trim().toUpperCase();
    const comCd = String(body.COM_CD || '').trim().toUpperCase();
    const comNm = String(body.COM_NM || '').trim();
    const parentComCd = String(body.PARENT_COM_CD || '').trim().toUpperCase() || null;
    const attrVal1 = String(body.ATTR_VAL1 || '').trim() || null;
    const attrVal2 = String(body.ATTR_VAL2 || '').trim() || null;
    const sortOrd = Number(body.SORT_ORD || 1) || 1;
    const useYn = String(body.USE_YN || 'Y').trim().toUpperCase() === 'N' ? 'N' : 'Y';

    if (!grpCd || !comCd || !comNm) {
      return { status: 400, body: { success: false, message: '그룹 코드, 상세 코드, 코드명은 필수입니다.' } };
    }
    await executeQuery(
      `UPDATE TB_COM_CODE
          SET COM_NM = ?, PARENT_COM_CD = ?, ATTR_VAL1 = ?, ATTR_VAL2 = ?, SORT_ORD = ?, USE_YN = ?, MOD_DT = NOW(), MOD_ID = 'ADMIN'
        WHERE GRP_CD = ? AND COM_CD = ?`,
      [comNm, parentComCd, attrVal1, attrVal2, sortOrd, useYn, grpCd, comCd]
    );
    return { status: 200, body: { success: true, message: '상세 코드가 수정되었습니다.' } };
  }

  return { status: 400, body: { success: false, message: '지원하지 않는 mode입니다.' } };
}

export async function handleDeleteAdmnSys010100(params = {}) {
  const targetType = String(params.targetType || '').trim().toUpperCase();
  const grpCd = String(params.grpId || params.GRP_CD || '').trim().toUpperCase();
  const comCd = String(params.codeId || params.COM_CD || '').trim().toUpperCase();
  const cascade = params.cascade === true || params.cascade === 'true';

  if (targetType === 'GROUP') {
    if (!grpCd) return { status: 400, body: { success: false, message: 'grpId가 필요합니다.' } };
    const [cntRow] = await executeQuery('SELECT COUNT(*) AS cnt FROM TB_COM_CODE WHERE GRP_CD = ?', [grpCd]);
    const childCount = Number(cntRow?.cnt || 0);
    if (childCount > 0 && !cascade) {
      return {
        status: 409,
        body: {
          success: false,
          errorCode: 'REQUIRE_CASCADE_CONFIRM',
          childCount,
          message: `하위 상세 코드 ${childCount}건이 존재합니다. 일괄 삭제하시겠습니까?`,
        },
      };
    }
    await executeQuery('DELETE FROM TB_COM_CODE WHERE GRP_CD = ?', [grpCd]);
    await executeQuery('DELETE FROM TB_COM_CODE_GRP WHERE GRP_CD = ?', [grpCd]);
    return { status: 200, body: { success: true, message: '코드 그룹이 삭제되었습니다.' } };
  }

  if (targetType === 'DETAIL') {
    if (!grpCd || !comCd) return { status: 400, body: { success: false, message: 'grpId와 codeId가 필요합니다.' } };
    const [cntRow] = await executeQuery(
      'SELECT COUNT(*) AS cnt FROM TB_COM_CODE WHERE GRP_CD = ? AND PARENT_COM_CD = ?',
      [grpCd, comCd]
    );
    const childCount = Number(cntRow?.cnt || 0);
    if (childCount > 0 && !cascade) {
      return {
        status: 409,
        body: {
          success: false,
          errorCode: 'REQUIRE_CASCADE_CONFIRM',
          childCount,
          message: `하위 분류 코드 ${childCount}건이 존재합니다. 일괄 삭제하시겠습니까?`,
        },
      };
    }
    await executeQuery('DELETE FROM TB_COM_CODE WHERE GRP_CD = ? AND PARENT_COM_CD = ?', [grpCd, comCd]);
    await executeQuery('DELETE FROM TB_COM_CODE WHERE GRP_CD = ? AND COM_CD = ?', [grpCd, comCd]);
    return { status: 200, body: { success: true, message: '상세 코드가 삭제되었습니다.' } };
  }

  return { status: 400, body: { success: false, message: 'targetType은 GROUP 또는 DETAIL이어야 합니다.' } };
}
