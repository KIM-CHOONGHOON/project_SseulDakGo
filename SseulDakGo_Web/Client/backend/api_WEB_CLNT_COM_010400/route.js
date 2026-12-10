/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-COM-010400 (공통 휴대폰 본인인증 모달)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010400/route.js
 * 엔드포인트: POST /api/clnt/com/010400
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

const smsCodeStore = new Map();

export async function processWebClntCom010400Post(body = {}) {
  const action = String(body.action || '').trim();
  const userNo = String(body.userNo || '').trim();
  const phone = String(body.phone || '').trim();
  const cleanPhone = phone.replace(/[^0-9]/g, '');

  if (action === 'sendSms') {
    if (cleanPhone.length < 10) {
      return {
        status: 400,
        body: { success: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '유효한 휴대폰 번호를 입력해 주세요.' },
      };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    smsCodeStore.set(cleanPhone, { code, expiresAt: Date.now() + 3 * 60 * 1000 });

    const aligoKey = process.env.ALIGO_API_KEY;
    const aligoUser = process.env.ALIGO_USER_ID;
    const aligoSender = process.env.ALIGO_SENDER;

    if (aligoKey && aligoUser && aligoSender) {
      try {
        const params = new URLSearchParams({
          key: aligoKey,
          user_id: aligoUser,
          sender: aligoSender,
          receiver: cleanPhone,
          msg: `[쓸고닦고] 본인인증 번호는 [${code}]입니다. (3분 이내 입력)`,
        });
        const aligoRes = await fetch(process.env.ALIGO_API_URL || 'https://apis.aligo.in/send/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: params.toString(),
        });
        const aligoData = await aligoRes.json();
        console.log('[Aligo]', aligoData);
        if (Number(aligoData?.result_code) !== 1) {
          return {
            status: 400,
            body: {
              success: false,
              msgCd: 'MSG_ERR_ATH_00001',
              msgTypeCd: 'ERR',
              message: aligoData?.message || '인증번호 문자 발송에 실패했습니다.',
              aligoResultCode: aligoData?.result_code,
            },
          };
        }
      } catch (err) {
        console.error('❌ Aligo SMS Send Error:', err);
        return {
          status: 502,
          body: {
            success: false,
            msgCd: 'MSG_ERR_ATH_00001',
            msgTypeCd: 'ERR',
            message: '알리고 문자 발송 서버 통신에 실패했습니다.',
          },
        };
      }
      return {
        status: 200,
        body: { success: true, msgCd: 'MSG_SUC_ATH_00001', msgTypeCd: 'SUC', message: '인증번호가 발송되었습니다.' },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        msgCd: 'MSG_SUC_ATH_00001',
        msgTypeCd: 'SUC',
        message: `인증번호가 발송되었습니다. (테스트 인증번호: ${code})`,
      },
    };
  }

  if (action === 'verifySms') {
    const inputCode = String(body.code || '').trim();
    const record = smsCodeStore.get(cleanPhone);
    if (!record || Date.now() > record.expiresAt) {
      return {
        status: 400,
        body: { success: false, verified: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '인증번호가 만료되었거나 발송 내역이 없습니다.' },
      };
    }
    if (record.code !== inputCode) {
      return {
        status: 400,
        body: { success: false, verified: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '인증번호가 일치하지 않습니다.' },
      };
    }
    return {
      status: 200,
      body: { success: true, verified: true, msgCd: 'MSG_SUC_COM_00002', msgTypeCd: 'SUC', message: '휴대폰 인증이 완료되었습니다.' },
    };
  }

  if (action === 'complete') {
    const termsAgreed = Boolean(body.termsAgreed);
    if (termsAgreed && userNo) {
      try {
        await executeQuery(
          `INSERT INTO TB_TERMS_AGREE_SIGN (USER_NO, USER_ROLE_CD, TERMS_CD, AGREE_YN, AGREE_DT)
           VALUES (?, 'C', 'TERMS_CARRIER_AUTH', 'Y', CURRENT_TIMESTAMP)`,
          [userNo]
        );
      } catch (err) {
        console.error('⚠️ TB_TERMS_AGREE_SIGN insert skipped/error:', err?.message);
      }
    }
    return {
      status: 200,
      body: { success: true, msgCd: 'MSG_SUC_COM_00002', msgTypeCd: 'SUC', message: '휴대폰 본인인증이 완료되었습니다.' },
    };
  }

  return {
    status: 400,
    body: { success: false, msgCd: 'MSG_ERR_COM_00001', msgTypeCd: 'ERR', message: '지원하지 않는 요청입니다.' },
  };
}
