/**
 * ============================================================================
 * [백엔드 API] 화면 ID: WEB-SRVC-COM-010200 (시공사 청소용역 요청 상세 조회 모달)
 * 파일 경로: SseulDakGo_Web/Service/backend/api_WEB_SRVC_COM_010200/route.js
 * 엔드포인트: GET /api/srvc/com/010200?orderNo={ORDER_NO}
 * ============================================================================
 */
import { executeQuery } from '../../../../lib/db.js';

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
      `SELECT O.ORDER_NO, O.CLEAN_LARGE_CD, O.ORDER_STATUS, O.ADDR_TEXT, O.PROPOSED_PRICE,
              O.HOPE_DT, O.REG_DT, C.USER_NM AS CLIENT_NM
         FROM TB_ORDER_MSTR O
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
          hopeWorkDt: o.HOPE_DT ? String(o.HOPE_DT).slice(0, 10) : '2026.11.30 (월)',
          contractEndDt: null,
          hopeTimeCd: 'MORNING',
          hopeTimeNm: '오전 (09:00 ~ 12:00 착수)',
          sidoNm: '',
          sigunguNm: '',
          roadAddr: o.ADDR_TEXT || '경기 고양시 덕양구 화정동',
          zipCd: '10498',
          detailAddr: null,
          detailAddrNotice: '상세 동·호수 및 의뢰인 직통 연락처는 양방향 이용료 결제 및 청약 최종 체결 후 안전하게 공개됩니다.',
        },
        environmentInfo: {
          elevatorYn: 'Y',
          elevatorLabel: '있음 (사용 가능)',
          parkingTypeCd: 'FREE',
          parkingLabel: '무료 주차 가능',
          petTypeCd: 'NONE',
          petLabel: '없음 (신규 공실)',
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
        clientMemo: '주방 후드 필터 안쪽 기름때와 안방 부부욕실 타일 줄눈 곰팡이 제거를 특히 꼼꼼하게 부탁드립니다.',
        attachedPhotos: (photoRows || []).map((p) => ({
          photoSeq: p.PHOTO_SEQ,
          areaLabel: p.AREA_LABEL,
          photoUrl: p.PHOTO_URL,
          mainYn: p.MAIN_YN,
        })),
        applyEligibility: {
          canApplyQuote: true,
          disableReason: null,
          nextScreenId: 'WEB-SRVC-QOT-010100',
        },
      };
    }
  } catch {
    // DB 미연결 시 기본 시드 반환
  }

  if (!orderData) {
    orderData = {
      orderSummary: {
        orderNo,
        cleanCatCd: 'MOVE_IN',
        cleanCatNm: '입주·이사 청소',
        orderTitle: '아파트 32평형 입주청소 요청',
        orderStatCd: 'QUOTE_WAIT',
        orderStatNm: '단독 청약 가능',
        regDt: '2026.11.27 14:20',
        fixedServiceAmt: 380000,
        clientMaskedNm: '김*훈',
      },
      scheduleAndLocation: {
        hopeWorkDt: '2026.11.30 (월)',
        contractEndDt: null,
        hopeTimeCd: 'MORNING',
        hopeTimeNm: '오전 (09:00 ~ 12:00 착수)',
        sidoNm: '경기',
        sigunguNm: '고양시 덕양구',
        roadAddr: '경기 고양시 덕양구 화정동',
        zipCd: '10498',
        detailAddr: null,
        detailAddrNotice: '상세 동·호수 및 의뢰인 직통 연락처는 양방향 이용료 결제 및 청약 최종 체결 후 안전하게 공개됩니다.',
      },
      environmentInfo: {
        elevatorYn: 'Y',
        elevatorLabel: '있음 (사용 가능)',
        parkingTypeCd: 'FREE',
        parkingLabel: '무료 주차 가능',
        petTypeCd: 'NONE',
        petLabel: '없음 (신규 공실)',
      },
      detailItems: [
        {
          detailSeq: 1,
          subCatCd: 'APT',
          subCatNm: '아파트 (방 3 · 욕실 2 · 발코니 2)',
          areaPyeong: 32,
          cycleDesc: null,
          unitServiceAmt: 380000,
        },
      ],
      applianceItems: [],
      clientMemo: '새집증후군 방지 및 환기 케어를 병행해주시면 감사하겠습니다. 주방 후드 필터 안쪽 기름때와 안방 부부욕실 타일 줄눈 곰팡이 제거를 특히 꼼꼼하게 부탁드립니다.',
      attachedPhotos: [],
      applyEligibility: {
        canApplyQuote: true,
        disableReason: null,
        nextScreenId: 'WEB-SRVC-QOT-010100',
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
