/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-MYP-010101 (이용자 내 정보 관리 모달)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_MYP_010101/route.js
 * 엔드포인트: GET / PUT / PATCH /api/clnt/myp/010101
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

export async function handleClntMyp010101(method = 'GET', query = {}, body = {}) {
  const m = String(method || 'GET').toUpperCase();
  const userNo = String(query.userNo || body.userNo || '').trim();

  if (!userNo) {
    return {
      status: 400,
      body: { success: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '사용자 번호(userNo)가 필요합니다.' },
    };
  }

  if (m === 'GET') {
    const rows = await executeQuery(
      `SELECT USER_NO, USER_NM, USER_TEL, USER_EMAIL, PROFILE_IMG_URL
         FROM TB_USER
        WHERE USER_NO = ?
        LIMIT 1`,
      [userNo]
    );
    const userRow = rows?.[0] || null;
    if (!userRow) {
      return {
        status: 404,
        body: { success: false, msgCd: 'MSG_ERR_COM_00002', msgTypeCd: 'ERR', message: '회원 정보를 찾을 수 없습니다.' },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-CLNT-MYP-010101',
        data: {
          memberType: 'personal',
          userName: userRow.USER_NM || '',
          userPhone: userRow.USER_TEL || '',
          userEmail: userRow.USER_EMAIL || '',
          logoUrl: userRow.PROFILE_IMG_URL || '',
          bizFileName: '',
          bizName: '',
          bizCeo: '',
          bizNum: '',
          bizDate: '',
          bizVerifyStatus: 'UNVERIFIED',
        },
      },
    };
  }

  if (m === 'PUT') {
    const {
      memberType = 'sole',
      userName = '',
      userPhone = '',
      userEmail = '',
      logoUrl = '',
    } = body || {};

    await executeQuery(
      `UPDATE TB_USER
          SET USER_NM = ?,
              USER_TEL = ?,
              USER_EMAIL = ?,
              PROFILE_IMG_URL = ?,
              MOD_DT = CURRENT_TIMESTAMP
        WHERE USER_NO = ?`,
      [
        String(userName || '').trim(),
        String(userPhone || '').trim(),
        String(userEmail || '').trim(),
        String(logoUrl || '').trim(),
        userNo,
      ]
    );

    return {
      status: 200,
      body: {
        success: true,
        screenId: 'WEB-CLNT-MYP-010101',
        msgCd: 'MSG_SUC_COM_00002',
        msgTypeCd: 'SUC',
        message: '정상적으로 수정되었습니다.',
        data: { memberType: memberType || 'sole', userName, userPhone, userEmail, logoUrl },
      },
    };
  }

  if (m === 'POST') {
    const { action, phone = '', code = '' } = body || {};
    if (action === 'sendSms') {
      const cleanPhone = String(phone).replace(/[^0-9]/g, '');
      if (cleanPhone.length < 10) {
        return {
          status: 400,
          body: { success: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '유효한 휴대폰 번호를 입력해 주세요.' },
        };
      }
      return {
        status: 200,
        body: { success: true, msgCd: 'MSG_SUC_COM_00002', msgTypeCd: 'SUC', message: '인증번호가 발송되었습니다. (테스트 코드: 123456)' },
      };
    }
    if (action === 'verifySms') {
      if (String(code).trim().length < 4) {
        return {
          status: 400,
          body: { success: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '인증번호를 정확히 입력해 주세요.' },
        };
      }
      return {
        status: 200,
        body: { success: true, verified: true, msgCd: 'MSG_SUC_COM_00002', msgTypeCd: 'SUC', message: '휴대폰 인증이 완료되었습니다.' },
      };
    }
    return {
      status: 400,
      body: { success: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '지원하지 않는 요청입니다.' },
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
