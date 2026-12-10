import React, { useState, useEffect, useCallback } from 'react';

const EMPTY_FORM = {
  prdCd: '',
  prdNm: '',
  prdDesc: '',
  monthlyFeeAmt: 0,
  feeDiscountRate: 0,
  maxRegionCnt: 1,
  maxTeamCnt: 1,
  pushDelaySec: 0,
  badgeTypeCd: 'NONE',
  sortOrd: 5,
  useYn: 'Y',
  regId: '',
  regDt: '',
  modId: '',
  modDt: '',
};

export default function WebAdmnSys010200() {
  const [useYnFilter, setUseYnFilter] = useState('ALL');
  const [pushPriorityModeYn, setPushPriorityModeYn] = useState('Y');
  const [products, setProducts] = useState([]);
  const [selectedPrdCd, setSelectedPrdCd] = useState('');
  const [isNewMode, setIsNewMode] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  const selectProduct = useCallback((item) => {
    if (!item) return;
    setIsNewMode(false);
    setSelectedPrdCd(item.prdCd);
    setForm({
      prdCd: item.prdCd || '',
      prdNm: item.prdNm || '',
      prdDesc: item.prdDesc || '',
      monthlyFeeAmt: Number(item.monthlyFeeAmt ?? 0),
      feeDiscountRate: Number(item.feeDiscountRate ?? 0),
      maxRegionCnt: Number(item.maxRegionCnt ?? 1),
      maxTeamCnt: Number(item.maxTeamCnt ?? 1),
      pushDelaySec: Number(item.pushDelaySec ?? 0),
      badgeTypeCd: item.badgeTypeCd || 'NONE',
      sortOrd: Number(item.sortOrd ?? 1),
      useYn: item.useYn || 'Y',
      regId: item.regId || '',
      regDt: item.regDt || '',
      modId: item.modId || '',
      modDt: item.modDt || '',
    });
  }, []);

  const fetchProducts = useCallback(async (preferredPrdCd = '') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admn/sys/010200?useYn=${encodeURIComponent(useYnFilter)}`);
      const json = await res.json();
      if (res.ok && json?.success) {
        const list = json.data?.products || [];
        setPushPriorityModeYn(json.data?.pushPriorityModeYn === 'N' ? 'N' : 'Y');
        setProducts(list);
        const target =
          list.find((p) => p.prdCd === (preferredPrdCd || selectedPrdCd)) ||
          list.find((p) => p.prdCd === 'PRO') ||
          list[0];
        if (target && !isNewMode) {
          selectProduct(target);
        }
      }
    } catch {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '멤버십 상품 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [useYnFilter, selectedPrdCd, isNewMode, selectProduct]);

  useEffect(() => {
    fetchProducts();
  }, [useYnFilter]);

  const handleSavePushPolicy = async () => {
    const res = await fetch('/api/admn/sys/010200', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actionType: 'UPDATE_PUSH_POLICY', pushPriorityModeYn }),
    });
    const json = await res.json();
    window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || (res.ok ? '저장되었습니다.' : '저장에 실패했습니다.'));
  };

  const handleResetToNew = () => {
    setIsNewMode(true);
    setSelectedPrdCd('');
    setForm({ ...EMPTY_FORM, sortOrd: products.length + 1 });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admn/sys/010200', {
      method: isNewMode ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(isNewMode ? form : { actionType: 'UPDATE_PRODUCT', ...form }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', json.message || '저장되었습니다.');
      setIsNewMode(false);
      fetchProducts(form.prdCd.toUpperCase());
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '저장에 실패했습니다.');
    }
  };

  const handleDeleteProduct = async () => {
    if (!form.prdCd || isNewMode) return;
    if (form.prdCd === 'FREE') {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '기본 무료(FREE) 상품은 삭제할 수 없습니다.');
      return;
    }
    if (!window.confirm(`상품 [${form.prdCd}]을(를) 삭제하시겠습니까?`)) return;
    const res = await fetch(`/api/admn/sys/010200?prdCd=${encodeURIComponent(form.prdCd)}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', json.message || '삭제되었습니다.');
      setSelectedPrdCd('');
      fetchProducts('');
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '삭제에 실패했습니다.');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#003d9b] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold">
          {toast}
        </div>
      )}

      {/* 상단 타이틀 & 글로벌 우선 푸시 스케줄링 */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#e0e3e5] shadow-sm">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#003d9b] bg-[#dae2ff] px-2.5 py-0.5 rounded-md">
              <span className="material-symbols-outlined text-[13px]">shield</span>
              WEB-ADMN-SYS-010200
            </span>
            <span className="text-xs text-[#434654] font-mono">TB_SRVC_MEMBERSHIP_PRD</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#191c1e] tracking-tight">
            시공사 월정액 멤버십 상품 및 알림 정책 관리
          </h1>
        </div>

        <div className="flex items-center gap-4 bg-[#f2f4f6] px-4 py-2.5 rounded-xl border border-[#e0e3e5]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#003d9b] shadow-xs">
              <span className="material-symbols-outlined text-[20px]">notifications_active</span>
            </div>
            <div>
              <div className="text-xs font-bold text-[#191c1e] flex items-center gap-1.5">
                <span>글로벌 우선 푸시 스케줄링</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#003d9b]/10 text-[#003d9b] font-bold rounded">PUSH_PRIORITY_MODE_YN</span>
              </div>
              <p className="text-[11px] text-[#434654] font-medium">ON: 유료 즉시(0초) / 무료 지연(20초) 발송</p>
            </div>
          </div>
          <div className="h-6 w-px bg-[#d8dadc]" />
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={pushPriorityModeYn === 'Y'}
                onChange={(e) => setPushPriorityModeYn(e.target.checked ? 'Y' : 'N')}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-[#d8dadc] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0052cc]" />
            </label>
            <button
              type="button"
              onClick={handleSavePushPolicy}
              className="px-3 py-1.5 rounded-lg bg-[#003d9b] hover:bg-[#0052cc] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">done_all</span>
              <span>설정 저장</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Tier 멤버십 요약 카드 */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {products.slice(0, 4).map((p) => {
          const isSelected = !isNewMode && selectedPrdCd === p.prdCd;
          const isMaster = p.prdCd === 'MASTER';
          return (
            <div
              key={p.prdCd}
              onClick={() => selectProduct(p)}
              className={`cursor-pointer bg-white rounded-2xl p-5 border-2 transition-all flex flex-col justify-between relative ${
                isSelected ? 'border-[#003d9b] ring-2 ring-[#003d9b]/20 shadow-md' : 'border-[#eceef0] hover:border-[#c3c6d6] shadow-sm'
              }`}
            >
              {isSelected && (
                <div className="absolute -top-3 right-4 bg-[#003d9b] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px]">check</span>
                  <span>선택/편집중</span>
                </div>
              )}
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#eceef0]">
                  <span className={`font-bold text-sm ${isMaster ? 'text-[#006a61]' : 'text-[#191c1e]'}`}>{p.prdNm}</span>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#dae2ff] text-[#003d9b]">{p.prdCd}</span>
                </div>
                <div className="py-4">
                  <div className="flex items-baseline gap-1">
                    <span className={`text-2xl font-extrabold tabular-nums ${isMaster ? 'text-[#006a61]' : 'text-[#003d9b]'}`}>
                      {Number(p.monthlyFeeAmt || 0).toLocaleString()}
                    </span>
                    <span className="text-xs text-[#434654]">원 / 월</span>
                  </div>
                  <div className="mt-2 text-xs flex items-center justify-between">
                    <span className="text-[#434654]">이용료 감면율</span>
                    <span className="font-mono font-bold text-[#006a61]">{Number(p.feeDiscountRate || 0).toFixed(2)}%</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#f2f4f6] flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between items-center text-[#434654]">
                  <span>권역 / 팀 한도</span>
                  <span className="font-mono font-semibold text-[#191c1e]">
                    {p.maxRegionCnt >= 999 ? '무제한' : `${p.maxRegionCnt}권역`} · {p.maxTeamCnt >= 999 ? '무제한' : `${p.maxTeamCnt}팀`}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[#434654]">
                  <span>활성 구독자</span>
                  <span className="font-mono font-bold text-[#003d9b]">{p.activeSubCnt || 0}개사</span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* 좌측 7 cols (목록) + 우측 5 cols (편집 폼) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#eceef0] shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 px-5 border-b border-[#eceef0] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-base text-[#191c1e]">상품 마스터 목록</h2>
              <p className="text-[11px] text-[#434654]">총 {products.length}건</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={useYnFilter}
                onChange={(e) => setUseYnFilter(e.target.value)}
                className="text-xs font-semibold bg-[#f2f4f6] border border-[#c3c6d6] text-[#191c1e] rounded-lg px-3 py-1.5"
              >
                <option value="ALL">전체 상태</option>
                <option value="Y">판매중 (Y)</option>
                <option value="N">판매중지 (N)</option>
              </select>
              <button
                type="button"
                onClick={handleResetToNew}
                className="px-3 py-1.5 rounded-lg bg-[#eceef0] hover:bg-[#e0e3e5] text-[#191c1e] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">add</span>
                <span>신규 등록</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f2f4f6] text-[#434654] font-semibold border-b border-[#e0e3e5] text-[11px]">
                  <th className="py-3 px-3 text-center">정렬</th>
                  <th className="py-3 px-3">상품코드</th>
                  <th className="py-3 px-3">상품명</th>
                  <th className="py-3 px-3 text-right">월 회비</th>
                  <th className="py-3 px-3 text-right">감면율</th>
                  <th className="py-3 px-3 text-center">푸시지연</th>
                  <th className="py-3 px-3 text-center">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f4f6]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-[#737685]">불러오는 중...</td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-[#737685]">조회된 상품이 없습니다.</td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const isSelected = !isNewMode && selectedPrdCd === p.prdCd;
                    return (
                      <tr
                        key={p.prdCd}
                        onClick={() => selectProduct(p)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#dae2ff]/40 border-l-4 border-l-[#003d9b]' : 'hover:bg-[#f7f9fb]'
                        }`}
                      >
                        <td className="py-3 px-3 text-center font-mono">{p.sortOrd}</td>
                        <td className="py-3 px-3 font-mono font-bold text-[#003d9b]">{p.prdCd}</td>
                        <td className="py-3 px-3 font-semibold text-[#191c1e]">{p.prdNm}</td>
                        <td className="py-3 px-3 text-right font-mono">{Number(p.monthlyFeeAmt || 0).toLocaleString()}원</td>
                        <td className="py-3 px-3 text-right font-mono text-[#006a61] font-bold">{Number(p.feeDiscountRate || 0).toFixed(2)}%</td>
                        <td className="py-3 px-3 text-center font-mono">{p.pushDelaySec}초</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.useYn === 'Y' ? 'bg-[#86f2e4] text-[#005049]' : 'bg-[#e0e3e5] text-[#434654]'}`}>
                            {p.useYn === 'Y' ? '판매중' : '중지'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 우측: 상품 정책 상세 설정 폼 */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#eceef0] shadow-sm p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#eceef0]">
            <div>
              <h2 className="font-bold text-base text-[#191c1e]">상품 정책 상세 설정</h2>
              <p className="text-[11px] text-[#434654]">선택된 상품의 요금 및 권한 속성 구성</p>
            </div>
            <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md ${isNewMode ? 'bg-[#006a61] text-white' : 'bg-[#003d9b] text-white'}`}>
              {isNewMode ? '신규 상품 등록' : `수정 (${form.prdCd})`}
            </span>
          </div>

          <form onSubmit={handleSaveProduct} className="flex flex-col gap-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#434654] mb-1">상품코드 (PRD_CD)</label>
                <input
                  type="text"
                  required
                  readOnly={!isNewMode}
                  value={form.prdCd}
                  onChange={(e) => setForm({ ...form, prdCd: e.target.value.toUpperCase() })}
                  className={`w-full rounded-lg px-3 py-2 font-mono font-bold ${isNewMode ? 'bg-white border border-[#c3c6d6]' : 'bg-[#eceef0] cursor-not-allowed'}`}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">상품명 (PRD_NM)</label>
                <input
                  type="text"
                  required
                  value={form.prdNm}
                  onChange={(e) => setForm({ ...form, prdNm: e.target.value })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#434654] mb-1">상품 상세설명</label>
              <textarea
                rows={2}
                value={form.prdDesc}
                onChange={(e) => setForm({ ...form, prdDesc: e.target.value })}
                className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#434654] mb-1">월 회비 (원)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.monthlyFeeAmt}
                  onChange={(e) => setForm({ ...form, monthlyFeeAmt: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 text-right font-mono font-bold text-[#003d9b]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">감면율 (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.01}
                  value={form.feeDiscountRate}
                  onChange={(e) => setForm({ ...form, feeDiscountRate: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 text-right font-mono font-bold text-[#006a61]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">최대 권역수 (999=무제한)</label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={form.maxRegionCnt}
                  onChange={(e) => setForm({ ...form, maxRegionCnt: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 text-right font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">최대 팀 수 (999=무제한)</label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={form.maxTeamCnt}
                  onChange={(e) => setForm({ ...form, maxTeamCnt: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 text-right font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">푸시 지연 (초)</label>
                <input
                  type="number"
                  min={0}
                  max={300}
                  value={form.pushDelaySec}
                  onChange={(e) => setForm({ ...form, pushDelaySec: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 text-right font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">대표 뱃지 타입</label>
                <select
                  value={form.badgeTypeCd}
                  onChange={(e) => setForm({ ...form, badgeTypeCd: e.target.value })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 bg-white"
                >
                  <option value="NONE">NONE (뱃지 없음)</option>
                  <option value="BASIC">BASIC</option>
                  <option value="PRO">PRO</option>
                  <option value="MASTER">MASTER</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">정렬 순번</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={form.sortOrd}
                  onChange={(e) => setForm({ ...form, sortOrd: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c3c6d6] px-3 py-2 text-right font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#434654] mb-1">판매 상태 (USE_YN)</label>
                <div className="flex gap-1.5 bg-[#f2f4f6] p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, useYn: 'Y' })}
                    className={`flex-1 py-1 rounded-md font-bold cursor-pointer ${form.useYn === 'Y' ? 'bg-[#003d9b] text-white' : 'text-[#434654]'}`}
                  >
                    판매중 (Y)
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, useYn: 'N' })}
                    className={`flex-1 py-1 rounded-md font-bold cursor-pointer ${form.useYn === 'N' ? 'bg-[#ba1a1a] text-white' : 'text-[#434654]'}`}
                  >
                    중지 (N)
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#eceef0]">
              <button
                type="button"
                disabled={isNewMode}
                onClick={handleDeleteProduct}
                className="px-3 py-2 rounded-xl bg-[#ffdad6] text-[#93000a] hover:bg-[#ba1a1a] hover:text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                상품 삭제
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetToNew}
                  className="px-3.5 py-2 rounded-xl bg-[#eceef0] text-[#191c1e] text-xs font-bold cursor-pointer"
                >
                  신규 등록 전환
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#003d9b] hover:bg-[#0052cc] text-white text-xs font-bold cursor-pointer"
                >
                  상품 정책 저장
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
