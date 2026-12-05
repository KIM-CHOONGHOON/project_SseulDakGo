import React, { useState, useEffect, useCallback } from 'react';

export default function WebSrvcMyp020102Modal({ isOpen, onClose, onSelectItem, registeredCount = 0 }) {
  const [docType, setDocType] = useState('ALL');
  const [specialtyCd, setSpecialtyCd] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!isOpen) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams({ docType, specialtyCd, keyword });
      const res = await fetch(`/api/srvc/myp/020102?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.success) {
        const list = json.data?.items || [];
        setItems(list);
        if (list.length > 0) setSelectedItem(list[0]);
        else setSelectedItem(null);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isOpen, docType, specialtyCd, keyword]);

  useEffect(() => {
    fetchItems();
  }, [isOpen, docType, specialtyCd]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (!selectedItem) return;
    onSelectItem?.(selectedItem);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[880px] max-h-[88vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[#191c1e] select-none">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#dae2ff]/40 via-white to-[#89f5e7]/30 flex items-center justify-between flex-shrink-0 shadow-sm">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <img src="/storage/sseuldakgo/logo/Logo_쓸고딱고.jpg" alt="쓸고닦고 로고" className="h-6 w-6 rounded object-cover shadow-xs" />
              <span className="bg-[#dae2ff] text-[#0040a2] font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md">WEB-SRVC-MYP-020102</span>
              <span className="text-xs text-[#434654] truncate">연동 화면: WEB-SRVC-MYP-020100 (사업자·자격증 등록)</span>
            </div>
            <h2 className="text-xl font-bold text-[#191c1e] mt-1.5">표준 자격·수료증 및 전문 역량 검색</h2>
            <p className="text-xs text-[#434654] mt-0.5">공통 코드 마스터(TB_COM_CODE)에 등록된 공식 자격·수료 항목을 선택하면 부모 화면 입력 폼에 자동 바인딩됩니다.</p>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-[#f2f4f6] hover:bg-[#e6e8ea] flex items-center justify-center text-[#434654] cursor-pointer ml-4">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Filter & Keyword Search Bar */}
        <div className="px-6 py-4 bg-[#f2f4f6] flex-shrink-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#434654] mr-1">문서 구분:</span>
            {[
              { code: 'ALL', label: '전체 (ALL)' },
              { code: 'LICENSE', label: '자격증 (LICENSE)' },
              { code: 'COMPLETION', label: '수료증 (COMPLETION)' },
              { code: 'CAREER', label: '경력·인증서 (CAREER)' },
            ].map((f) => (
              <button
                key={f.code}
                type="button"
                onClick={() => setDocType(f.code)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  docType === f.code ? 'bg-[#0052cc] text-white shadow-xs' : 'bg-white text-[#434654] hover:bg-[#dae2ff]/40'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-4">
              <select
                value={specialtyCd}
                onChange={(e) => setSpecialtyCd(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white text-sm border border-[#c3c6d6] cursor-pointer"
              >
                <option value="ALL">전체 전문 분야 (ALL)</option>
                <option value="APPLIANCE">가전 분해케어 (APPLIANCE)</option>
                <option value="MOVE_IN">입주·이사 청소 (MOVE_IN)</option>
                <option value="REGULAR">정기·상가 청소 (REGULAR)</option>
                <option value="COMMON">공통·방역·안전 (COMMON)</option>
              </select>
            </div>
            <div className="md:col-span-6 relative">
              <span className="material-symbols-outlined text-[18px] text-[#434654] absolute left-3 top-1/2 -translate-y-1/2">search</span>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchItems()}
                placeholder="자격·수료증 명칭 또는 발급기관 키워드 입력"
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-white text-sm border border-[#c3c6d6]"
              />
              {keyword && (
                <button type="button" onClick={() => setKeyword('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#434654] cursor-pointer">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={fetchItems}
                className="w-full h-10 rounded-xl bg-[#2d3133] hover:bg-[#3b4358] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">search</span>
                <span>검색</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search Results */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-[#f7f9fb]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#191c1e]">검색 결과 총 {items.length}건</span>
            <span className="text-[#006a61] font-semibold">※ 최대 5건까지 등록 가능 (현재 등록: {registeredCount} / 5건)</span>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-[#737685]">검색 중...</div>
          ) : items.length === 0 ? (
            <div className="py-10 text-center space-y-2 bg-white rounded-2xl">
              <span className="material-symbols-outlined text-[36px] text-[#737685]">search_off</span>
              <p className="text-sm font-bold text-[#191c1e]">검색 조건에 일치하는 표준 자격·수료증이 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => {
                const isSel = selectedItem?.comCd === item.comCd;
                return (
                  <div
                    key={item.comCd}
                    onClick={() => setSelectedItem(item)}
                    className={`cursor-pointer p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSel ? 'bg-[#dae2ff]/40 shadow-md ring-2 ring-[#003d9b]' : 'bg-white hover:bg-[#f2f4f6] shadow-sm'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="bg-[#dae2ff] text-[#0040a2] text-[11px] font-bold px-2.5 py-0.5 rounded-full">{item.docTypeNm} ({item.attrVal1})</span>
                        <span className="bg-[#e6e8ea] text-[#434654] text-[11px] font-bold px-2.5 py-0.5 rounded-full">{item.parentComNm} ({item.parentComCd})</span>
                        <span className="font-mono text-[11px] font-bold text-[#003d9b] bg-white px-2 py-0.5 rounded">{item.comCd}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[#191c1e] mt-1.5">{item.comNm}</h3>
                      {item.attrVal2 && <p className="text-xs text-[#434654] mt-0.5">{item.attrVal2}</p>}
                    </div>
                    <button
                      type="button"
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex-shrink-0 cursor-pointer ${
                        isSel ? 'bg-[#0052cc] text-white' : 'bg-[#f2f4f6] text-[#191c1e]'
                      }`}
                    >
                      {isSel ? '선택됨' : '이 항목 선택'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 직접 입력 폴백 */}
          <div className="p-3.5 rounded-2xl bg-[#f2f4f6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#434654]">찾으시는 표준 자격·수료증이 목록에 없나요? 직접 입력(<span className="font-mono font-bold">ETC_CUSTOM</span>)으로 바인딩할 수 있습니다.</p>
            <button
              type="button"
              onClick={() => setSelectedItem({ comCd: 'ETC_CUSTOM', comNm: '', attrVal1: 'LICENSE', docTypeNm: '자격증', parentComCd: 'COMMON', parentComNm: '공통·방역·안전' })}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#e6e8ea] text-xs font-bold shadow-xs flex-shrink-0 cursor-pointer"
            >
              직접 입력으로 선택
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white flex-shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#eceef0]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-[#0052cc] text-white text-[11px] font-bold px-2.5 py-0.5 rounded flex-shrink-0">선택됨</span>
            <span className="text-xs font-bold text-[#191c1e] truncate">
              {selectedItem ? `[${selectedItem.docTypeNm} · ${selectedItem.parentComNm}] ${selectedItem.comNm || '직접 입력(ETC_CUSTOM)'}` : '항목을 선택해 주세요.'}
            </span>
          </div>
          <div className="flex items-center justify-end gap-2.5 flex-shrink-0">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-[#f2f4f6] hover:bg-[#e6e8ea] text-xs font-bold cursor-pointer">취소</button>
            <button
              type="button"
              disabled={!selectedItem}
              onClick={handleApply}
              className="px-5 py-2 rounded-xl bg-[#0052cc] hover:bg-[#003d9b] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>부모 화면에 자동 바인딩 적용</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
