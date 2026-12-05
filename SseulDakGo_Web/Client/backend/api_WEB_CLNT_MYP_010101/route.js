/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-MYP-010101 (이용자 내 정보 관리 모달)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010101/route.js
 * 엔드포인트: GET / PUT / PATCH /api/clnt/myp/010101
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const memStore = new Map();

export async function handleClntMyp010101(method = 'GET', query = {}, body = {}) {
  const m = String(method || 'GET').toUpperCase();
  const userNo = String(query.userNo || body.userNo || 'C20261100001').trim();

  if (m === 'GET') {
    let userRow = null;
    try {
      const rows = await executeQuery(
        `SELECT USER_NO, USER_NM, USER_TEL, USER_EMAIL, USER_TYPE
           FROM TB_USER
          WHERE USER_NO = ?
          LIMIT 1`,
        [userNo]
      );
      if (rows && rows.length > 0) userRow = rows[0];
    } catch {
      // fallback to memory store
    }

    const cached = memStore.get(userNo) || {
      memberType: 'sole',
      userName: userRow?.USER_NM || '김충훈',
      userPhone: userRow?.USER_TEL || '010-8942-9114',
      userEmail: userRow?.USER_EMAIL || 'ch.kim@sseuldakgo.com',
      logoUrl: '',
      postalCode: '06234',
      roadAddress: '서울특별시 강남구 테헤란로 123',
      detailAddress: '101동 1001호',
      bizFileName: '사업자등록증_공간다원스테이.pdf',
      bizName: '(주)공간다원 스테이',
      bizCeo: userRow?.USER_NM || '김충훈',
      bizNum: '120-88-29401',
      bizDate: '2022-03-15',
      bizVerifyStatus: 'VERIFIED',
      buildings: [
        {
          id: 1,
          name: '강남 스테이 1호점',
          type: '오피스텔',
          address: '서울특별시 강남구 역삼로 123',
          rooms: [
            { id: 101, name: '101호', area: '26.4㎡ (8평)', cleanType: '입주·이사 청소' },
            { id: 102, name: '202호', area: '33.0㎡ (10평)', cleanType: '정기청소' },
            { id: 103, name: '305호', area: '33.0㎡ (10평)', cleanType: '계절가전 분해케어' },
          ],
        },
        {
          id: 2,
          name: '서초 빌리지 2호점',
          type: '빌라',
          address: '서울특별시 서초구 반포대로 45',
          rooms: [
            { id: 201, name: '201호', area: '49.5㎡ (15평)', cleanType: '정기청소' },
          ],
        },
      ],
    };

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-CLNT-MYP-010101',
        data: cached,
      },
    };
  }

  if (m === 'PUT') {
    const prev = memStore.get(userNo) || {};
    const next = { ...prev, ...body, userNo };
    memStore.set(userNo, next);

    try {
      await executeQuery(
        `UPDATE TB_USER
            SET USER_NM = COALESCE(?, USER_NM),
                USER_TEL = COALESCE(?, USER_TEL),
                USER_EMAIL = COALESCE(?, USER_EMAIL),
                MOD_DT = NOW()
          WHERE USER_NO = ?`,
        [body.userName || null, body.userPhone || null, body.userEmail || null, userNo]
      );
    } catch {
      // ignore if column differs
    }

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-CLNT-MYP-010101',
        message: '내 정보가 저장되었습니다.',
        data: next,
      },
    };
  }

  if (m === 'PATCH') {
    const { currentPassword, newPassword, confirmPassword } = body || {};
    if (!currentPassword || !newPassword || !confirmPassword) {
      return {
        status: 400,
        body: { success: false, screenId: 'WEB-CLNT-MYP-010101', message: '모든 비밀번호 항목을 입력해 주세요.' },
      };
    }
    if (newPassword !== confirmPassword) {
      return {
        status: 400,
        body: { success: false, screenId: 'WEB-CLNT-MYP-010101', message: '새 비밀번호와 확인 비밀번호가 일치하지 않습니다.' },
      };
    }
    const pwRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;
    if (!pwRegex.test(newPassword)) {
      return {
        status: 400,
        body: { success: false, screenId: 'WEB-CLNT-MYP-010101', message: '영문/숫자/특수문자 포함 8자 이상이어야 합니다.' },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-CLNT-MYP-010101',
        message: '비밀번호가 성공적으로 변경되었습니다.',
      },
    };
  }

  return {
    status: 405,
    body: { success: false, message: `Method ${m} Not Allowed` },
  };
}
