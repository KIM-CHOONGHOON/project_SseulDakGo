import React from 'react';

export default function WebSrvcMyp020104Modal({ isOpen, onClose, cert, onConfirmDelete }) {
  if (!isOpen || !cert) return null;

  const docTypeLabel =
    cert.cat === 'COMPLETION' || cert.cat === 'COURSE'
      ? '수료증 (COMPLETION)'
      : cert.cat === 'CAREER'
      ? '경력·인증서 (CAREER)'
      : '자격증 (LICENSE)';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="web-srvc-myp-020104-title"
        className="w-full max-w-[480px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Warning Header */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-b from-rose-50 to-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-[24px]">delete_forever</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-rose-100 text-rose-700 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                [WEB-SRVC-MYP-020104]
              </span>
              <span className="text-xs font-semibold text-slate-500">자격·수료증 항목 삭제 확인</span>
            </div>
            <h2 id="web-srvc-myp-020104-title" className="text-lg font-bold text-slate-900 mt-2">
              [WEB-SRVC-MYP-020104] 선택한 자격·수료증을 목록에서 삭제하시겠습니까?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Target Item Summary Card */}
        <div className="mx-6 p-4 rounded-2xl bg-slate-100/80 space-y-1.5 border border-slate-200/70">
          <div className="flex items-center justify-between gap-2">
            <span className="bg-[#dae2ff] text-[#0040a2] text-[11px] font-bold px-2 py-0.5 rounded">
              {docTypeLabel}
            </span>
            <span className="font-mono text-[11px] font-semibold text-slate-500">
              certSeq: {cert.certSeq ? `#${cert.certSeq}` : '신규'}
            </span>
          </div>
          <p className="text-base font-bold text-slate-900">{cert.name}</p>
          <p className="text-xs text-slate-500">
            발급기관: {cert.org || '-'} · 취득일: {cert.date || '-'}
          </p>
        </div>

        {/* Soft-Delete & Persistence Notice Box */}
        <div className="mx-6 mt-3 p-3.5 rounded-xl bg-rose-50/80 text-rose-800 text-xs space-y-1.5 leading-relaxed border border-rose-100">
          <p>• 확인 시 화면의 &apos;등록 자격·수료증 목록&apos;에서 즉시 제거되며, 기존 DB 등록 건(certSeq 존재 항목)은 삭제 대기열(deletedCertSeqs)에 보관됩니다.</p>
          <p>• 하단 &apos;내 정보 저장&apos; 버튼을 최종 클릭해야 DB(TB_SERVICE_CERT)에 논리 삭제(DEL_YN = &apos;Y&apos;) 처리가 확정됩니다.</p>
          <p>• 만약 해당 항목이 현재 &apos;변경 모드(editingCertId)&apos;로 열려 있는 경우 편집 상태도 함께 초기화됩니다.</p>
        </div>

        {/* Modal Footer Action Buttons */}
        <div className="px-6 py-4 mt-4 bg-slate-50 border-t border-slate-200/70 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmDelete?.(cert);
              onClose?.();
            }}
            className="px-5 py-2.5 rounded-xl bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            <span>목록에서 삭제</span>
          </button>
        </div>
      </div>
    </div>
  );
}
