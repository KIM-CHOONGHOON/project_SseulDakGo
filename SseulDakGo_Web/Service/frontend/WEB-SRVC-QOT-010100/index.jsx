import React, { useState, useEffect } from 'react';

/**
 * 화면 ID: WEB-SRVC-QOT-010100
 * 화면명: 확정가 청소용역 청약 신청 모달
 */
export default function WebSrvcQot010100({ isOpen = true, orderNo, userInfo, onClose, onSuccess }) {
  const [orderSummary, setOrderSummary] = useState(null);
  const [teams, setTeams] = useState([]);
  const [assignedTeamNo, setAssignedTeamNo] = useState('');
  const [planWorkTime, setPlanWorkTime] = useState('오전 (09:00 시작)');
  const [appealMsg, setAppealMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isOpen || !orderNo) return;
    const uNo = userInfo?.USER_NO || '';
    fetch(`/api/srvc/qot/010100?orderNo=${encodeURIComponent(orderNo)}&userNo=${encodeURIComponent(uNo)}`)
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.data) {
          setOrderSummary(json.data.orderSummary || null);
          const tList = Array.isArray(json.data.teams) ? json.data.teams : [];
          setTeams(tList);
          if (tList.length > 0) setAssignedTeamNo(tList[0].teamNo);
        }
      })
      .catch(() => {});
  }, [isOpen, orderNo, userInfo?.USER_NO]);

  if (!isOpen) return null;

  const selectedTeam = teams.find((t) => t.teamNo === assignedTeamNo) || teams[0];

  const handleSubmit = async () => {
    setSubmitting(true);
    setToast(null);
    try {
      const res = await fetch('/api/srvc/qot/010100', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userNo: userInfo?.USER_NO || '',
          orderNo,
          assignedTeamNo,
          planWorkTime,
          appealMsg,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setToast({ type: 'error', title: '청약 신청 오류', desc: json?.message || '청약 신청 중 오류가 발생했습니다.' });
        setSubmitting(false);
        return;
      }
      setToast({
        type: 'success',
        title: '청약 신청이 정상 접수되었습니다.',
        desc: `단독 선착순 배정 완료 (${orderSummary?.orderNo || orderNo})`,
      });
      setTimeout(() => {
        onSuccess?.(json.data);
        onClose?.();
      }, 1800);
    } catch {
      setToast({ type: 'error', title: '통신 오류', desc: '서버 통신 중 오류가 발생했습니다.' });
      setSubmitting(false);
    }
  };

  const timeSlots = [
    { val: '오전 (09:00 시작)', title: '오전', sub: '09:00 시작', icon: 'wb_sunny' },
    { val: '오후 (13:00 시작)', title: '오후', sub: '13:00 시작', icon: 'light_mode' },
    { val: '협의 (고객 시간 협의)', title: '협의', sub: '고객 시간 협의', icon: 'forum' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div
        aria-labelledby="modalTitle"
        aria-modal="true"
        role="dialog"
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0052cc] via-[#006a61] to-[#0052cc]" />

        {/* 1. Modal Header */}
        <header className="px-6 py-4 sm:py-5 bg-white flex items-start justify-between relative shadow-sm z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 bg-slate-100 text-[#003d9b] font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0052cc]" />
                WEB-SRVC-QOT-010100
              </span>
              <span className="inline-flex items-center gap-1 bg-[#86f2e4]/30 text-[#006f66] text-[11px] font-bold px-2 py-0.5 rounded-md">
                <span className="material-symbols-outlined text-[14px]">lock</span>
                선착순 1개사 단독 청약
              </span>
            </div>
            <h2 className="text-lg sm:text-[22px] font-semibold text-[#191c1e] tracking-tight" id="modalTitle">
              확정가 청소용역 청약 신청
            </h2>
            <p className="text-xs text-[#434654] flex items-center gap-1.5">
              <span className="font-mono text-[#003d9b] font-semibold">{orderSummary?.orderNo || orderNo}</span>
              <span>·</span>
              <span>{orderSummary?.cleanCatNm || '청소 용역'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 rounded-xl text-[#737685] hover:text-[#191c1e] hover:bg-slate-100 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {/* 2. Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 bg-[#f2f4f6] space-y-4">
          {/* Section 1: 투입 전담 팀 선택 */}
          <section className="p-4 bg-white rounded-xl shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="flex items-center gap-1.5 text-[#191c1e] text-base font-bold" htmlFor="teamSelect">
                <span className="material-symbols-outlined text-[#003d9b] text-[18px]">badge</span>
                <span>1. 투입 전담 팀 선택</span>
                <span aria-hidden="true" className="text-[#ba1a1a] font-bold">*</span>
              </label>
              <span className="text-[#434654] text-[11px] inline-flex items-center gap-1">
                <span>직원/팀구성 관리 (WEB-SRVC-PTN-010000)</span>
                <span className="material-symbols-outlined text-[13px]">open_in_new</span>
              </span>
            </div>
            <div className="relative">
              <select
                id="teamSelect"
                value={assignedTeamNo}
                onChange={(e) => setAssignedTeamNo(e.target.value)}
                className="w-full bg-white text-[#191c1e] text-sm font-semibold rounded-xl px-3.5 py-3 pr-10 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003d9b] cursor-pointer"
              >
                {teams.length === 0 ? (
                  <option value="">등록된 전담 팀이 없습니다 (1인 시공사로 신청)</option>
                ) : (
                  teams.map((t) => (
                    <option key={t.teamNo} value={t.teamNo}>
                      [{t.teamNm}] 제1팀장: {t.leaderNm} · 총 {t.staffCnt}명
                    </option>
                  ))
                )}
              </select>
            </div>
            {selectedTeam && (
              <div className="bg-[#dae2ff]/40 rounded-lg px-3.5 py-2.5 text-[#001848] flex items-center justify-between text-[13px] flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#0052cc] text-[16px]">verified</span>
                  <span className="font-medium">담당 제1팀장: {selectedTeam.leaderNm}</span>
                </div>
                <div className="flex items-center gap-1 text-[#0052cc] font-bold">
                  <span className="material-symbols-outlined text-[16px]">groups</span>
                  <span>총 투입 인원: {selectedTeam.staffCnt}명 (자동 반영)</span>
                </div>
              </div>
            )}
          </section>

          {/* Section 2: 제안 시공 시간대 선택 */}
          <section className="p-4 bg-white rounded-xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#191c1e] text-base font-bold">
                <span className="material-symbols-outlined text-[#003d9b] text-[18px]">schedule</span>
                <span>2. 제안 시공 시간대</span>
                <span aria-hidden="true" className="text-[#ba1a1a] font-bold">*</span>
              </span>
              <span className="text-[11px] text-[#434654] font-medium">택 1 필수</span>
            </div>
            <div aria-label="제안 시공 시간대" className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="radiogroup">
              {timeSlots.map((slot) => {
                const active = planWorkTime === slot.val;
                return (
                  <button
                    key={slot.val}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPlanWorkTime(slot.val)}
                    className={`p-3 rounded-xl text-center cursor-pointer transition-all relative flex flex-col items-center justify-center gap-1 ${
                      active
                        ? 'bg-[#dae2ff]/40 text-[#001848] font-bold ring-2 ring-[#0052cc]'
                        : 'bg-white text-[#434654] hover:text-[#191c1e] hover:bg-slate-100 border border-slate-200 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`material-symbols-outlined text-[16px] ${active ? 'text-[#0052cc]' : 'text-[#737685]'}`}>{slot.icon}</span>
                      <span className="text-base">{slot.title}</span>
                    </div>
                    <span className={`text-[11px] font-medium ${active ? 'text-[#003d9b]' : 'text-[#737685]'}`}>{slot.sub}</span>
                    {active && (
                      <span className="absolute top-2 right-2 text-[#0052cc]">
                        <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 3: 장비 및 전문성 어필 메시지 */}
          <section className="p-4 bg-white rounded-xl shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-[#191c1e] text-base font-bold" htmlFor="appealMessage">
                <span className="material-symbols-outlined text-[#003d9b] text-[18px]">edit_note</span>
                <span>3. 장비·전문성 어필 메시지</span>
              </label>
              <span className={`text-[11px] font-mono ${appealMsg.length >= 480 ? 'text-[#ba1a1a]' : 'text-[#737685]'}`}>
                {appealMsg.length} / 500자
              </span>
            </div>
            <textarea
              id="appealMessage"
              maxLength={500}
              rows={3}
              value={appealMsg}
              onChange={(e) => setAppealMsg(e.target.value)}
              placeholder="보유 전문 장비(고온 스팀살균기, 친환경 세제 등), 시공 경력, 꼼꼼한 작업 계획을 고객님께 안내해 주세요. (금액 수정 및 별도 입찰 불가)"
              className="w-full rounded-xl bg-white border border-slate-200 p-3 text-sm text-[#191c1e] placeholder:text-[#737685]/70 focus:outline-none focus:ring-2 focus:ring-[#003d9b] resize-none"
            />
            <div className="flex items-center gap-1 text-[11px] text-[#737685]">
              <span className="material-symbols-outlined text-[14px]">info</span>
              <span>확정 지정가 주문이므로 추가 금액 요구는 규정상 엄격히 제한됩니다.</span>
            </div>
          </section>

          {/* Section 4: 청약 정책 안내 */}
          <aside aria-label="청약 정책 안내" className="bg-[#eceef0] p-3.5 rounded-xl text-xs text-[#434654] space-y-1.5">
            <div className="flex items-center gap-1.5 text-[#003d9b] font-bold text-[13px] mb-1">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              <span>신청 전 반드시 확인해주세요</span>
            </div>
            <p className="leading-relaxed">• 선착순 1개 시공사 단독 청약으로 등록되며, 청약 유효기간은 신청일로부터 7일입니다.</p>
            <p className="leading-relaxed text-[#ba1a1a] font-medium">
              • 청약·계약 확정 후 정당한 사유 없는 일방 취소 시 위약금 및 8일 거래정지(누적 10회 시 영구정지)가 적용됩니다.
            </p>
          </aside>
        </div>

        {/* 3. Pre-Footer Highlight Summary Box */}
        <section aria-label="발주 요약 정보" className="px-4 sm:px-6 py-3.5 bg-[#dae2ff]/25 z-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white rounded-xl p-3.5 shadow-sm">
            <div className="min-w-0 flex flex-col justify-center">
              <span className="text-[11px] font-semibold text-[#434654] flex items-center gap-1">
                <span className="material-symbols-outlined text-[#003d9b] text-[15px]">location_on</span>
                서비스 기본 주소
              </span>
              <p className="text-sm font-bold text-[#191c1e] mt-0.5 truncate">{orderSummary?.roadAddr || '-'}</p>
            </div>
            <div className="flex flex-col justify-center sm:pl-2">
              <span className="text-[11px] font-semibold text-[#434654] flex items-center gap-1">
                <span className="material-symbols-outlined text-[#003d9b] text-[15px]">calendar_today</span>
                희망 시공 시작일
              </span>
              <p className="text-sm font-bold text-[#191c1e] mt-0.5">{orderSummary?.hopeWorkDt || '-'}</p>
            </div>
            <div className="flex flex-col justify-center sm:text-right">
              <span className="text-[11px] font-semibold text-[#434654] flex items-center sm:justify-end gap-1">
                <span className="material-symbols-outlined text-[#006a61] text-[15px]">payments</span>
                용역비용 (수정 불가)
              </span>
              <p className="text-lg font-extrabold text-[#0052cc] tabular-nums mt-0.5">
                {Number(orderSummary?.fixedServiceAmt || 0).toLocaleString()}
                <span className="text-[13px] font-bold text-[#434654] ml-0.5">원</span>
              </p>
            </div>
          </div>
        </section>

        {/* 4. Modal Footer */}
        <footer className="px-4 sm:px-6 py-4 bg-white flex items-center justify-between sm:justify-end gap-3 shadow-lg z-10">
          <div className="text-[11px] text-[#737685] hidden sm:block mr-auto">단독 배정 확정 시 즉시 알림 발송</div>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-[#e6e8ea] hover:bg-[#e0e3e5] text-[#191c1e] text-[13px] font-bold transition-all text-center cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 sm:flex-none px-8 py-2.5 rounded-xl bg-[#0052cc] hover:bg-[#003d9b] text-white text-[13px] font-extrabold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>{submitting ? '청약 처리 중...' : '청약하기'}</span>
          </button>
        </footer>

        {toast && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-[#2d3133] text-[#eff1f3] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50">
            <span className={`material-symbols-outlined text-[22px] ${toast.type === 'error' ? 'text-rose-400' : 'text-[#86f2e4]'}`}>
              {toast.type === 'error' ? 'error' : 'check_circle'}
            </span>
            <div className="flex-1 text-left min-w-0">
              <p className="text-[13px] font-bold">{toast.title}</p>
              <p className="text-[11px] opacity-80 truncate">{toast.desc}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
