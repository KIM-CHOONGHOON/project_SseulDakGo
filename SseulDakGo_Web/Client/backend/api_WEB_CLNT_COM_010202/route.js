/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-CLNT-COM-010202 (고객 대표 사진/회사 로고 이미지 변경 모달)
 * 파일 경로: SseulDakGo_Web/Client/backend/api_WEB_CLNT_COM_010202/route.js
 * 엔드포인트: GET / POST / DELETE /api/clnt/com/010202
 * ============================================================================
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { executeQuery } from '../../../../lib/db.js';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const STORAGE_ROOT = 'C:\\SseulDakGo_Storage\\project\\client_logo';

function buildStoredFileName(userNo, ext) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const ts = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CLNT_LOGO_${userNo}_${ts}_${rand}.${ext}`;
}

export async function handleGetClientLogo(userNo) {
  const rows = await executeQuery(
    `SELECT U.USER_NO, U.USER_NM AS CLIENT_NM, U.PROFILE_IMG_URL,
            DATE_FORMAT(U.MOD_DT, '%Y-%m-%d %H:%i:%s') AS updatedAt
       FROM TB_USER U
      WHERE U.USER_NO = ?
      LIMIT 1`,
    [userNo]
  );
  if (!rows || rows.length === 0) {
    return { status: 404, body: { success: false, screenId: 'WEB-CLNT-COM-010202', message: '고객 회원 정보를 찾을 수 없습니다.' } };
  }
  const u = rows[0];
  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-CLNT-COM-010202',
      logoUrl: u.PROFILE_IMG_URL || null,
      data: {
        userNo: u.USER_NO,
        clientNm: u.CLIENT_NM || '고객',
        currentLogoUrl: u.PROFILE_IMG_URL || null,
        updatedAt: u.updatedAt || null,
      },
    },
  };
}

export async function handleUploadClientLogo({ userNo, origName, mimeType, buffer }) {
  if (!userNo) {
    return { status: 400, body: { success: false, message: 'userNo가 필요합니다.' } };
  }
  if (!buffer || buffer.length === 0) {
    return { status: 400, body: { success: false, message: '업로드할 이미지 파일이 없습니다.' } };
  }
  if (buffer.length > MAX_LOGO_BYTES) {
    return { status: 400, body: { success: false, message: '이미지 크기는 최대 5MB까지 가능합니다.' } };
  }
  const ext = path.extname(String(origName || 'logo.png')).replace('.', '').toLowerCase() || 'png';
  if (!ALLOWED_EXTS.has(ext) && !ALLOWED_MIMES.has(String(mimeType || '').toLowerCase())) {
    return { status: 400, body: { success: false, message: 'JPG, PNG, WEBP 이미지 파일만 업로드 가능합니다.' } };
  }

  fs.mkdirSync(STORAGE_ROOT, { recursive: true });
  const storedName = buildStoredFileName(userNo, ext);
  const fullPath = path.join(STORAGE_ROOT, storedName);
  fs.writeFileSync(fullPath, buffer);

  const logoUrl = `data:${mimeType || 'image/png'};base64,${buffer.toString('base64')}`;

  await executeQuery(
    `UPDATE TB_USER
        SET PROFILE_IMG_URL = ?,
            MOD_DT = NOW()
      WHERE USER_NO = ?`,
    [logoUrl, userNo]
  );

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-CLNT-COM-010202',
      logoUrl,
      message: '대표 사진 / 회사 로고가 저장되었습니다.',
    },
  };
}

export async function handleResetClientLogo(userNo) {
  if (!userNo) {
    return { status: 400, body: { success: false, message: 'userNo가 필요합니다.' } };
  }
  await executeQuery(
    `UPDATE TB_USER
        SET PROFILE_IMG_URL = NULL,
            MOD_DT = NOW()
      WHERE USER_NO = ?`,
    [userNo]
  );
  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-CLNT-COM-010202',
      logoUrl: null,
      message: '대표 사진 / 회사 로고가 초기화되었습니다.',
    },
  };
}
