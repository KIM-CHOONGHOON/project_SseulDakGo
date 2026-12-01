import { executeQuery } from '../../../../lib/db.js';

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const serviceUserNo = url.searchParams.get('serviceUserNo') || '';
    if (!serviceUserNo) {
      return Response.json({ success: false, message: 'serviceUserNo가 필요합니다.' }, { status: 400 });
    }
    const rows = await executeQuery(
      `SELECT T.TEAM_NO,
              T.TEAM_NM,
              T.TEAM_LEADER_STAFF_NO AS LEADER_STAFF_NO,
              COALESCE(S.STAFF_NM, '대표자') AS LEADER_NM,
              GREATEST(0, COUNT(DISTINCT M.STAFF_NO) - 1) AS EXTRA_MEMBER_CNT
         FROM TB_SERVICE_TEAM T
         LEFT JOIN TB_SERVICE_STAFF S ON T.TEAM_LEADER_STAFF_NO = S.STAFF_NO
         LEFT JOIN TB_SERVICE_TEAM_MEMBER M ON T.TEAM_NO = M.TEAM_NO AND M.DEL_YN = 'N'
        WHERE T.USER_NO = ? AND T.USE_YN = 'Y'
        GROUP BY T.TEAM_NO, T.TEAM_NM, T.TEAM_LEADER_STAFF_NO, S.STAFF_NM, T.REG_DT
        ORDER BY CASE WHEN T.TEAM_NM IN ('회사 대표팀', '대표팀') THEN 0 ELSE 1 END ASC, T.REG_DT ASC`,
      [serviceUserNo]
    );
    const data = (rows || []).map((r) => ({
      ...r,
      DISPLAY_LABEL: `[${r.TEAM_NM}] 팀장 ${r.LEADER_NM} 외 ${Number(r.EXTRA_MEMBER_CNT || 0)}명`,
    }));
    return Response.json({ success: true, data });
  } catch (err) {
    return Response.json({ success: false, message: err?.message || '팀 목록 조회 오류' }, { status: 500 });
  }
}
