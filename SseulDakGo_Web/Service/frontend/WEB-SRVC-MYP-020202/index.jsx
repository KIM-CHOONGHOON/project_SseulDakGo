/**
 * ============================================================================
 * [프론트엔드 모달] 화면 ID: WEB-SRVC-MYP-020202 (자격증/수료증 삭제 확인 모달)
 * 파일 경로: SseulDakGo_Web/Service/frontend/WEB-SRVC-MYP-020202/index.jsx
 * 연동 API : PATCH /api/srvc/myp/020202
 * ============================================================================
 */
import React, { useState } from 'react';

export default function WebSrvcMyp020202Modal({
  isOpen,
  certItem,
  userNo,
  onCancel,
  onDeleted,
}) {
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !certItem) return null;

  const handleConfirmDelete = async () => {
    setSubmitting(true);
    try {
      const certNo = certItem.CERT_NO || certItem.certNo || certItem.id;
      const res = await fetch('/api/srvc/myp/020202', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certNo, userNo }),
      });
      const data = await res.json();
      if (data?.success) {
        onDeleted?.(certNo);
      }
    } catch (err) {
      console.error('[WEB-SRVC-MYP-020202] 삭제 처리 오류:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-slate-200">
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">WEB-SRVC-MYP-020202</span>
          <h2 className="text-base font-bold text-slate-900 mt-1">자격증/수료증 삭제 확인</h2>
        </div>
        <div className="p-6 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">선택한 자격증/수료증을 삭제하시겠습니까?</p>
          <p className="mt-2 text-xs text-slate-500">
            대상: {certItem.CUSTOM_CERT_NM || certItem.CERT_NM || '-'}
          </p>
        </div>
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onCancel?.()}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmDelete}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {submitting ? '삭제 중...' : '삭제'}
          </button>
        </div>
      </div>
    </div>
  );
}
