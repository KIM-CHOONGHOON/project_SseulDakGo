import React, { useState, useEffect } from 'react';

/**
 * 화면 ID: WEB-SRVC-COM-010200
 * 화면명: 이용자 청소용역 요청 상세 내역 모달
 */
export default function WebSrvcCom010200({ isOpen = true, orderNo, onClose, onApplyQuote, userInfo }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !orderNo) return;
    setLoading(true);
    const uNo = userInfo?.USER_NO || 'S20261000001';
    fetch(`/api/srvc/com/010200?orderNo=${encodeURIComponent(orderNo)}&userNo=${encodeURIComponent(uNo)}`)
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.data) {
          setDetail(json.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isOpen, orderNo, userInfo?.USER_NO]);

  if (!isOpen) return null;

  const summary = detail?.orderSummary || {
    orderNo: orderNo || 'ORD-202611-0082',
    cleanCatNm: '입주·이사 청소',
    orderStatNm: '단독 청약 가능',
    regDt: '2026.11.27 14:20',
    fixedServiceAmt: 380000,
  };
  const loc = detail?.scheduleAndLocation || {
    hopeWorkDt: '2026.11.30 (월)',
    hopeTimeNm: '오전 (09:00 ~ 12:00 착수)',
    roadAddr: '경기 고양시 덕양구 화정동',
    zipCd: '10498',
    detailAddrNotice: '상세 동·호수 및 의뢰인 직통 연락처는 양방향 이용료 결제 및 청약 최종 체결 후 안전하게 공개됩니다.',
  };
  const env = detail?.environmentInfo || {
    elevatorLabel: '있음 (사용 가능)',
    parkingLabel: '무료 주차 가능',
    petLabel: '없음 (신규 공실)',
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-4xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[92vh]" onClick={(e) => e.stopPropagation()}>
        <header className="sticky top-0 z-30 bg-white px-6 py-5 flex items-center justify-between shadow-sm border-b border-slate-100">
          <div className="flex flex-col min-w-0 pr-4">
            <div className="flex items-center flex-wrap gap-2 mb-1.5">
              <span className="bg-blue-50 text-blue-800 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded">WEB-SRVC-COM-010200</span>
              <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">{summary.cleanCatNm}</span>
              <span className="bg-teal-50 text-teal-800 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
                {summary.orderStatNm}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight truncate">이용자 청소용역 요청 상세 내역</h2>
            <div className="flex items-center gap-2 mt-1 text-slate-500 text-xs">
              <span>발주번호 <strong className="font-semibold text-slate-900">{summary.orderNo}</strong></span>
              <span>·</span>
              <span>발주등록일시 {summary.regDt}</span>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="창 닫기" className="w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer">
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500 font-semibold">요청 상세 내역을 불러오는 중...</div>
          ) : (
            <>
              <section className="rounded-xl p-6 bg-blue-700 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="bg-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full inline-block">역경매·흥정 없는 100% 고객 확정 지정가</span>
                  <div className="text-base font-bold text-white/95">이용자 확정 용역 대금 (현장 직불 100%)</div>
                </div>
                <div className="flex items-baseline">
                  <span className="text-[38px] tracking-tight font-extrabold text-white">{Number(summary.fixedServiceAmt || 0).toLocaleString()}</span>
                  <span className="text-lg font-bold text-white ml-1">원</span>
                </div>
              </section>

              <section className="bg-white rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <span className="material-symbols-outlined text-blue-700 text-[20px]">calendar_month</span>
                  <h3 className="text-base font-bold text-slate-900">희망 일정 및 현장 위치</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <span className="text-xs text-slate-500 block">희망 시공 시작일</span>
                    <span className="text-sm font-bold text-slate-900">{loc.hopeWorkDt}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <span className="text-xs text-slate-500 block">희망 시간대</span>
                    <span className="text-sm font-bold text-teal-700">{loc.hopeTimeNm}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg md:col-span-2 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-xs text-slate-500 block">서비스 기본 주소</span>
                      <span className="text-sm font-semibold text-slate-900">{loc.roadAddr}</span>
                    </div>
                    {loc.zipCd && <span className="bg-slate-200 px-2 py-0.5 rounded text-xs font-mono text-slate-700">우편번호 {loc.zipCd}</span>}
                  </div>
                  <div className="md:col-span-2 bg-slate-100 p-3.5 rounded-lg text-xs text-slate-700 font-medium">{loc.detailAddrNotice}</div>
                </div>
              </section>

              <section className="bg-white rounded-xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-700 text-[20px]">engineering</span>
                  <h3 className="text-base font-bold text-slate-900">현장 작업 여건</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-4 rounded-xl text-center">
                    <span className="text-xs text-slate-500 block">엘리베이터</span>
                    <span className="text-sm font-bold text-blue-700">{env.elevatorLabel}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl text-center">
                    <span className="text-xs text-slate-500 block">주차 지원 여건</span>
                    <span className="text-sm font-bold text-teal-700">{env.parkingLabel}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl text-center">
                    <span className="text-xs text-slate-500 block">반려동물 잔여 털</span>
                    <span className="text-sm font-bold text-slate-900">{env.petLabel}</span>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-700 text-[20px]">sticky_note_2</span>
                  <h3 className="text-base font-bold text-slate-900">이용자 현장 요청사항 메모</h3>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-800 leading-relaxed">
                  {detail?.clientMemo || '등록된 요청사항 메모가 없습니다.'}
                </div>
              </section>
            </>
          )}
        </div>

        <footer className="sticky bottom-0 z-30 bg-white px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-slate-500 text-xs">
            <span className="material-symbols-outlined text-teal-600 text-[18px]">verified</span>
            <span>선착순 1개 시공사 단독 청약 체결 방식 (경매·중복 청약 없음)</span>
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold cursor-pointer">닫기</button>
            <button type="button" onClick={() => onApplyQuote?.(summary.orderNo)} className="px-6 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer">
              <span>이 요청건 단독 청약 신청하기</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
