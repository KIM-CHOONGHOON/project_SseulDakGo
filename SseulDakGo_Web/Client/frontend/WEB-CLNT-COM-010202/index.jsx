import React, { useState, useEffect, useRef } from 'react';

export default function WebClntCom010202Modal({ isOpen, onClose, userNo, currentLogoUrl, onLogoUpdated }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setPreviewUrl('');
    setSelectedFile(null);
    setToastMsg('');
  }, [isOpen]);

  if (!isOpen) return null;

  const applyFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToastMsg('이미지 크기는 최대 5MB까지 가능합니다.');
      return;
    }
    setSelectedFile(file);
    setToastMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    applyFile(file);
    e.target.value = '';
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setToastMsg('변경할 이미지 파일을 먼저 선택해 주세요.');
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('userNo', userNo || 'C20261100001');
      formData.append('file', selectedFile);
      const res = await fetch('/api/clnt/com/010202', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        onLogoUpdated?.(json.logoUrl || previewUrl);
        onClose?.();
      } else {
        setToastMsg(json?.message || '저장에 실패했습니다.');
      }
    } catch (err) {
      console.error('[WEB-CLNT-COM-010202] upload error:', err);
      setToastMsg(`저장 중 오류: ${err?.message || '알 수 없는 오류'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('등록된 대표 사진 / 회사 로고를 초기화하시겠습니까?')) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clnt/com/010202?userNo=${encodeURIComponent(userNo || 'C20261100001')}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        setPreviewUrl('');
        setSelectedFile(null);
        onLogoUpdated?.(null);
        onClose?.();
      } else {
        setToastMsg(json?.message || '초기화에 실패했습니다.');
      }
    } catch {
      setToastMsg('초기화 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/70 backdrop-blur-md" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="web-clnt-com-010202-title"
        className="relative w-full max-w-xl bg-white rounded-3xl border border-slate-200/90 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-6 sm:px-7 py-5 border-b border-slate-100 bg-white flex items-start justify-between gap-4 shrink-0">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-extrabold font-mono bg-sky-50 text-sky-700 border border-sky-200">
                WEB-CLNT-COM-010202
              </span>
              <span className="text-slate-300 text-xs font-bold">·</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <span className="material-symbols-outlined text-[15px] text-teal-600">verified</span>
                고객 프로필 브랜딩 관리
              </span>
            </div>
            <h1 id="web-clnt-com-010202-title" className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1.5">
              대표 사진 / 회사 로고 이미지 변경
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              고객 대시보드와 프로필 카드에 노출되는 대표 사진 또는 회사 로고 이미지를 등록·변경합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 p-2 -mr-1.5 -mt-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </header>

        <div className="overflow-y-auto p-6 sm:p-7 flex flex-col gap-6">
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px] text-sky-600">compare</span>
                현재 로고 vs 변경 미리보기
              </h2>
              <span className="text-[11px] text-slate-400 font-medium">플랫폼 공통 규격: 1:1 원형 렌더링</span>
            </div>

            <div className="bg-gradient-to-b from-slate-50/90 to-slate-100/70 border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex items-center justify-around gap-4 shadow-inner">
              <div className="flex flex-col items-center text-center gap-2 flex-1">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-2 border-slate-200 shadow-sm flex items-center justify-center overflow-hidden">
                  {currentLogoUrl ? (
                    <img src={currentLogoUrl} alt="현재 대표 로고" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-center p-2 text-slate-600">
                      <span className="material-symbols-outlined text-3xl text-slate-400">person</span>
                    </div>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-600">현재 대표 로고</span>
              </div>

              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0">
                <span className="material-symbols-outlined text-sky-600 text-lg">arrow_forward</span>
              </div>

              <div className="flex flex-col items-center text-center gap-2 flex-1">
                <div className="relative">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-2 border-teal-500 ring-4 ring-teal-500/15 shadow-md flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      <img src={previewUrl} alt="새 로고 미리보기" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-sky-600 via-teal-500 to-emerald-400 flex flex-col items-center justify-center p-2 text-white">
                        <span className="material-symbols-outlined text-3xl">cleaning_services</span>
                        <span className="text-[10px] font-black uppercase">CLIENT</span>
                      </div>
                    )}
                  </div>
                  <span className="absolute -top-1 -right-1 z-10 shadow-sm px-2 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-extrabold border border-white">
                    NEW
                  </span>
                </div>
                <span className="text-xs font-bold text-teal-700">변경 적용 미리보기</span>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px] text-sky-600">cloud_upload</span>
                새 대표 로고 이미지 파일 등록
              </h2>
              <span className="text-[11px] text-sky-700 font-bold bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                권장 400 × 400px 이상
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer?.files?.[0];
                applyFile(file);
              }}
              className="rounded-2xl border-2 border-dashed border-slate-300 hover:border-sky-500 bg-slate-50/70 hover:bg-sky-50/40 p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors"
            >
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
              </div>
              <p className="text-xs font-bold text-slate-800">
                {selectedFile ? selectedFile.name : '클릭하여 이미지 파일을 선택하세요 (JPG, PNG, WEBP / 최대 5MB)'}
              </p>
            </div>
          </section>
        </div>

        <footer className="px-6 sm:px-7 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
          >
            기본 로고로 초기화
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
            >
              취소
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleUpload}
              className="px-5 py-2 rounded-xl bg-[#003d9b] hover:bg-[#0052cc] text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60"
            >
              {saving ? '저장 중...' : '로고 저장'}
            </button>
            {toastMsg && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                <span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span>
                <span>{toastMsg}</span>
              </div>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
