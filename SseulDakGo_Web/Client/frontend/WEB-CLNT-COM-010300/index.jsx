/**
 * ============================================================================
 * [프론트엔드 모달] 화면 ID: WEB-CLNT-COM-010300 (공통 안내·오류·경고 메시지 출력 모달)
 * 파일 경로: SseulDakGo_Web/Client/frontend/WEB-CLNT-COM-010300/index.jsx
 * 연동 API : GET /api/clnt/com/010300
 * ============================================================================
 */
import React, { useEffect, useState } from 'react';

const TYPE_STYLE_MAP = {
  SUC: {
    icon: 'check_circle',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    tagClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    label: '정상',
  },
  INF: {
    icon: 'info',
    badgeClass: 'bg-blue-50 text-[#003d9b] border-blue-200',
    tagClass: 'bg-blue-50 text-[#003d9b] border border-blue-200',
    label: '안내',
  },
  WRN: {
    icon: 'warning',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    tagClass: 'bg-amber-50 text-amber-700 border border-amber-200',
    label: '경고',
  },
  ERR: {
    icon: 'error',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    tagClass: 'bg-rose-50 text-rose-700 border border-rose-200',
    label: '오류',
  },
};

export default function WebClntCom010300Modal({
  isOpen,
  msgCd,
  msgTypeCd = 'INF',
  msgTitle,
  msgText,
  onClose,
}) {
  const [data, setData] = useState({
    msgTypeCd,
    msgTypeNm: TYPE_STYLE_MAP[msgTypeCd]?.label || '안내',
    msgTitle: msgTitle || '',
    msgText: msgText || '',
  });

  useEffect(() => {
    if (!isOpen) return;
    if (!msgCd) {
      setData({
        msgTypeCd,
        msgTypeNm: TYPE_STYLE_MAP[msgTypeCd]?.label || '안내',
        msgTitle: msgTitle || TYPE_STYLE_MAP[msgTypeCd]?.label || '안내',
        msgText: msgText || '',
      });
      return;
    }

    fetch(`/api/clnt/com/010300?msgCd=${encodeURIComponent(msgCd)}&msgTypeCd=${encodeURIComponent(msgTypeCd)}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData?.success && resData.data) {
          setData(resData.data);
        }
      })
      .catch(() => {});
  }, [isOpen, msgCd, msgTypeCd, msgTitle, msgText]);

  if (!isOpen) return null;

  const activeType = String(data.msgTypeCd || 'INF').toUpperCase();
  const style = TYPE_STYLE_MAP[activeType] || TYPE_STYLE_MAP.INF;

  return (
    <div
      className="fixed inset-0 z-[160] bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[440px] rounded-xl bg-white shadow-2xl border-2 border-[#003d9b] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${style.badgeClass}`}>
              <span className="material-symbols-outlined text-[24px]">{style.icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {data.msgTitle || style.label}
                </h2>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold ${style.tagClass}`}>
                  {data.msgTypeNm || style.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">쓸고닦고 (SseulDakGo)</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={() => onClose?.()}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 border-2 border-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Body: 세로 방향 1줄 아래에 MSG_TEXT 출력 */}
        <div className="px-6 py-5 space-y-2.5">
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {data.msgText}
          </p>
          {msgText && msgText.trim() !== (data.msgText || '').trim() && (
            <p className="text-xs text-slate-600 bg-slate-100 rounded-lg px-3.5 py-2.5 border border-slate-200 leading-relaxed whitespace-pre-line">
              {msgText}
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 pb-6 pt-2 flex items-center justify-end">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="w-full bg-[#003d9b] border-2 border-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl px-6 py-3 cursor-pointer"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
