/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-COM-010200 (시공사 청소용역 요청 상세 조회 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js
 * 엔드포인트: GET /api/srvc/com/010200?orderNo={ORDER_NO}
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';
import { checkScheduleConflict } from '../api_WEB_SRVC_QOT_010100/route.js';

export async function processWebSrvcCom010200(query = {}) {
  const orderNo = String(query.orderNo || '').trim();
  const serviceUserNo = String(query.userNo || 'S20261000001').trim();

  if (!orderNo) {
    return {
      status: 400,
      body: {
        success: false,
        code: 'ERR_MISSING_ORDER_NO',
        message: '조회할 발주번호(orderNo)가 누락되었습니다.',
      },
    };
  }

  let orderData = null;

  try {
    const rows = await executeQuery(
      `SELECT O.ORDER_NO, D.CLEAN_LARGE_CD, O.ORDER_STATUS, O.ADDR_TEXT, O.PROPOSED_PRICE,
              O.PARKING_AVAIL_CD, O.DETAIL_REQ_NOTE,
              DATE_FORMAT(D.HOPE_CLEAN_DATE, '%Y-%m-%d') AS HOPE_DT,
              D.HOPE_CLEAN_TIME, D.WORK_TIME_SLOT, D.CONTRACT_TERM_DAYS, D.CLEAN_DAYS_CONFIG,
              O.REG_DT, C.USER_NM AS CLIENT_NM
         FROM TB_ORDER_MSTR O
         LEFT JOIN TB_ORDER_DTL D ON O.ORDER_NO = D.ORDER_NO
         LEFT JOIN TB_USER C ON O.CLIENT_USER_NO = C.USER_NO
        WHERE O.ORDER_NO = ?
        LIMIT 1`,
      [orderNo]
    );

    if (rows && rows.length > 0) {
      const o = rows[0];
      const rawNm = o.CLIENT_NM || '김고객';
      const maskedNm = rawNm.length >= 2 ? `${rawNm[0]}*${rawNm.slice(2)}` : rawNm;
      const catCd = o.CLEAN_LARGE_CD || 'MOVEOUT';
      const catNm = catCd === 'REGULAR' ? '정기청소' : catCd === 'APPLIANCE' ? '계절가전 분해케어' : '입주·이사 청소';

      const dtlRows = await executeQuery(
        `SELECT ORDER_DTL_SEQ, SUB_CAT_CD, SUB_CAT_NM, AREA_PYEONG, CYCLE_DESC, UNIT_SERVICE_AMT
           FROM TB_ORDER_DTL WHERE ORDER_NO = ? ORDER BY ORDER_DTL_SEQ ASC`,
        [orderNo]
      ).catch(() => []);

      const appRows = await executeQuery(
        `SELECT APP_ITEM_SEQ, APPLIANCE_TYPE_CD, APPLIANCE_TYPE_NM, SPEC_CD, SPEC_NM, QTY, UNIT_AMT
           FROM TB_ORDER_APPLIANCE_ITEM WHERE ORDER_NO = ? ORDER BY APP_ITEM_SEQ ASC`,
        [orderNo]
      ).catch(() => []);

      const photoRows = await executeQuery(
        `SELECT PHOTO_SEQ, AREA_LABEL, PHOTO_URL, MAIN_YN
           FROM TB_ORDER_PHOTO WHERE ORDER_NO = ? AND PHOTO_STAGE_CD = 'REQ' ORDER BY MAIN_YN DESC, PHOTO_SEQ ASC`,
        [orderNo]
      ).catch(() => []);

      const conflict = await checkScheduleConflict(executeQuery, serviceUserNo, o);

      orderData = {
        orderSummary: {
          orderNo: o.ORDER_NO,
          cleanCatCd: catCd,
          cleanCatNm: catNm,
          orderTitle: `${o.ADDR_TEXT || ''} ${catNm} 요청`,
          orderStatCd: o.ORDER_STATUS || 'BID_OPEN',
          orderStatNm: o.ORDER_STATUS === 'BID_OPEN' ? '단독 청약 가능' : (o.ORDER_STATUS || '단독 청약 가능'),
          regDt: o.REG_DT ? String(o.REG_DT).slice(0, 16).replace('T', ' ') : '2026.11.27 14:20',
          fixedServiceAmt: Number(o.PROPOSED_PRICE || 0),
          clientMaskedNm: maskedNm,
        },
        scheduleAndLocation: {
          hopeWorkDt: o.HOPE_DT ? String(o.HOPE_DT).slice(0, 10) : '-',
          contractEndDt: null,
          hopeTimeCd: catCd === 'REGULAR' ? '' : (o.WORK_TIME_SLOT || ''),
          hopeTimeNm: catCd === 'REGULAR' ? '' : (o.HOPE_CLEAN_TIME || o.WORK_TIME_SLOT || '-'),
          sidoNm: '',
          sigunguNm: '',
          roadAddr: o.ADDR_TEXT || '-',
          zipCd: '',
          detailAddr: null,
          detailAddrNotice: '상세 동·호수 및 의뢰인 직통 연락처는 양방향 이용료 결제 및 청약 최종 체결 후 안전하게 공개됩니다.',
        },
        environmentInfo: {
          parkingTypeCd: o.PARKING_AVAIL_CD || '',
          parkingLabel:
            o.PARKING_AVAIL_CD === 'YES' || o.PARKING_AVAIL_CD === 'FREE'
              ? '무료 주차 가능'
              : o.PARKING_AVAIL_CD === 'PAID'
              ? '유료 주차'
              : o.PARKING_AVAIL_CD === 'NO' || o.PARKING_AVAIL_CD === 'NONE'
              ? '주차 불가'
              : '-',
        },
        detailItems: (dtlRows || []).map((d) => ({
          detailSeq: d.ORDER_DTL_SEQ,
          subCatCd: d.SUB_CAT_CD,
          subCatNm: d.SUB_CAT_NM,
          areaPyeong: d.AREA_PYEONG,
          cycleDesc: d.CYCLE_DESC,
          unitServiceAmt: Number(d.UNIT_SERVICE_AMT || 0),
        })),
        applianceItems: (appRows || []).map((a) => ({
          appItemSeq: a.APP_ITEM_SEQ,
          applianceTypeCd: a.APPLIANCE_TYPE_CD,
          applianceTypeNm: a.APPLIANCE_TYPE_NM,
          specCd: a.SPEC_CD,
          specNm: a.SPEC_NM,
          qty: Number(a.QTY || 1),
          unitAmt: Number(a.UNIT_AMT || 0),
        })),
        clientMemo: o.DETAIL_REQ_NOTE ? String(o.DETAIL_REQ_NOTE).trim() : '등록된 요청사항 메모가 없습니다.',
        attachedPhotos: (photoRows || []).map((p) => ({
          photoSeq: p.PHOTO_SEQ,
          areaLabel: p.AREA_LABEL,
          photoUrl: p.PHOTO_URL,
          mainYn: p.MAIN_YN,
        })),
        applyEligibility: {
          canApplyQuote: !conflict.isConflict,
          disableReason: conflict.isConflict ? (conflict.reason || '기존 청약 일정과 중복되어 청약할 수 없습니다.') : null,
          nextScreenId: 'WEB-SRVC-QOT-010100',
        },
      };
    }
  } catch (err) {
    console.error('❌ [api_WEB_SRVC_COM_010200] DB 조회 오류:', err);
    return {
      status: 500,
      body: {
        success: false,
        code: 'ERR_DB_QUERY',
        message: '발주 상세 정보를 조회하는 중 오류가 발생했습니다.',
      },
    };
  }

  if (!orderData) {
    return {
      status: 404,
      body: {
        success: false,
        code: 'ERR_ORDER_NOT_FOUND',
        message: '해당 발주 정보를 찾을 수 없습니다.',
      },
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      screenId: 'WEB-SRVC-COM-010200',
      data: orderData,
    },
  };
}
