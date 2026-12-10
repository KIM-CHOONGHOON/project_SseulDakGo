import React, { useState, useEffect } from 'react';

export default function WebClntCom010400Modal({
  isOpen,
  onClose,
  initialPhone = '',
  userNo = '',
  onVerified,
}) {
  const [carrier, setCarrier] = useState('SKT');
  const [mvnoCarrier, setMvnoCarrier] = useState('SKT 알뜰폰');
  const [phone, setPhone] = useState(initialPhone || '');
  const [code, setCode] = useState('');
  const [remainingSec, setRemainingSec] = useState(180);
  const [timerActive, setTimerActive] = useState(false);
  const [isCodeVerified, setIsCodeVerified] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const formatPhone = (val) => {
    const d = String(val || '').replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  };

  useEffect(() => {
    if (isOpen) {
      setPhone(formatPhone(initialPhone || ''));
      setCode('');
      setRemainingSec(180);
      setTimerActive(false);
      setIsCodeVerified(false);
    }
  }, [isOpen, initialPhone]);

  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  if (!isOpen) return null;

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const selectedCarrierLabel = carrier === '알뜰폰' ? mvnoCarrier : carrier;

  const handleSendSms = async () => {
    if (!phone.trim()) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '휴대폰 번호를 입력해 주세요.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/clnt/com/010400', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sendSms',
          userNo,
          carrier: selectedCarrierLabel,
          phone: phone.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        setRemainingSec(180);
        setTimerActive(true);
        setIsCodeVerified(false);
        window.__openCommonMsgModal?.(json?.msgCd || 'MSG_SUC_ATH_00001', json?.msgTypeCd || 'SUC', json?.message || '인증번호가 발송되었습니다.');
      } else {
        window.__openCommonMsgModal?.(json?.msgCd || 'MSG_ERR_ATH_00001', 'ERR', json?.message || '인증번호 발송에 실패했습니다.');
      }
    } catch {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '서버 통신 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (code.trim().length !== 6) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '인증번호 6자리를 입력해 주세요.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/clnt/com/010400', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verifySms',
          userNo,
          phone: phone.trim(),
          code: code.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json?.verified) {
        setTimerActive(false);
        setIsCodeVerified(true);
      } else {
        window.__openCommonMsgModal?.(json?.msgCd || 'MSG_ERR_COM_00001', json?.msgTypeCd || 'ERR', json?.message || '인증번호가 일치하지 않습니다.');
      }
    } catch {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '서버 통신 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!isCodeVerified) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '휴대폰 인증번호 확인을 먼저 완료해 주세요.');
      return;
    }
    if (!termsAgreed) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '통신사 이용약관 및 개인정보 수집·이용에 동의해 주세요.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/clnt/com/010400', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'complete',
          userNo,
          carrier: selectedCarrierLabel,
          phone: phone.trim(),
          termsAgreed: true,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        onVerified?.({ phone: phone.trim(), carrier: selectedCarrierLabel });
        onClose?.();
      } else {
        window.__openCommonMsgModal?.(json?.msgCd || 'MSG_ERR_COM_00002', json?.msgTypeCd || 'ERR', json?.message || '본인인증 완료 처리에 실패했습니다.');
      }
    } catch {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '서버 통신 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title-010400"
        className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-9 h-9 rounded-lg bg-[#dae2ff] flex items-center justify-center text-[#003d9b]">
              <span className="material-symbols-outlined text-[20px]">verified_user</span>
            </div>
            <div className="flex items-center gap-2.5">
              <h1 id="modal-title-010400" className="text-lg font-bold text-slate-900">
                휴대폰 본인인증
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono text-[11px] font-semibold border border-slate-200">
                WEB-CLNT-COM-010400
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={() => onClose?.()}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* 1. 통신사 선택 */}
          <section className="border-2 border-[#003d9b] rounded-xl p-5 bg-white">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">1. 통신사 선택</h2>
              <span className="text-[11px] font-semibold text-[#003d9b]">쓸고닦고 (SseulDakGo)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {['SKT', 'KT', 'LG U+', '알뜰폰'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCarrier(c)}
                  className={`h-11 rounded-lg border-2 text-[13px] transition-colors cursor-pointer ${
                    carrier === c
                      ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                      : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200 hover:border-slate-200 font-semibold'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            {carrier === '알뜰폰' && (
              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2">
                {['SKT 알뜰폰', 'KT 알뜰폰', 'LG U+ 알뜰폰'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMvnoCarrier(m)}
                    className={`h-10 rounded-lg border-2 text-[11px] transition-colors cursor-pointer ${
                      mvnoCarrier === m
                        ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                        : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200 hover:border-slate-200 font-semibold'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 2. 휴대폰 번호 및 인증번호 입력 */}
          <section className="border-2 border-[#003d9b] rounded-xl p-5 bg-white space-y-4">
            <h2 className="text-base font-bold text-slate-900">2. 휴대폰 번호 및 인증번호 입력</h2>
            <div>
              <label htmlFor="phone-input-010400" className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                휴대폰 번호
              </label>
              <div className="flex gap-2">
                <input
                  id="phone-input-010400"
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  placeholder="010-0000-0000"
                  className="flex-1 h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#003d9b]"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendSms}
                  className="h-11 px-4 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-[13px] font-bold whitespace-nowrap hover:bg-[#0052cc] hover:border-[#0052cc] cursor-pointer"
                >
                  인증번호 전송
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="code-input-010400" className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                인증번호 (6자리)
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    id="code-input-010400"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="인증번호 6자리 입력"
                    className="w-full h-11 pl-3.5 pr-20 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#003d9b]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-[#dae2ff] text-[#003d9b] text-[11px] font-bold tabular-nums">
                    {formatTime(remainingSec)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleVerifyCode}
                  className="h-11 px-4 rounded-lg bg-[#006a61] border-2 border-[#006a61] text-white text-[13px] font-bold whitespace-nowrap hover:opacity-95 cursor-pointer"
                >
                  인증확인
                </button>
              </div>
              {isCodeVerified && (
                <p className="mt-2 text-xs text-[#006a61] font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  <span>인증번호가 확인되었습니다.</span>
                </p>
              )}
            </div>
          </section>

          {/* 3. 약관 동의 */}
          <section className="rounded-xl p-4 bg-slate-100 border border-slate-200">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="terms-checkbox-010400" className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  id="terms-checkbox-010400"
                  type="checkbox"
                  checked={termsAgreed}
                  onChange={(e) => setTermsAgreed(e.target.checked)}
                  className="w-[18px] h-[18px] rounded border-slate-400 text-[#003d9b] focus:ring-[#003d9b] cursor-pointer"
                />
                <span className="text-sm text-slate-900">[필수] 통신사 이용약관 및 개인정보 수집·이용 동의</span>
              </label>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="h-11 px-5 rounded-lg bg-slate-100 border-2 border-slate-100 text-slate-700 hover:bg-slate-200 hover:border-slate-200 text-[13px] font-bold cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleComplete}
            className="h-11 px-6 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white hover:bg-[#0052cc] hover:border-[#0052cc] text-[13px] font-bold cursor-pointer"
          >
            인증 완료
          </button>
        </div>
      </div>
    </div>
  );
}
