import React, { useState, useEffect, useCallback } from 'react';

export default function WebAdmnCom010000() {
  const [period, setPeriod] = useState('30d');
  const [region, setRegion] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [data, setData] = useState(null);

  const fetchAdminDashboard = useCallback(async (p = page, ps = pageSize, st = status, kw = keyword, pr = period, rg = region) => {
    try {
      const qs = new URLSearchParams({ period: pr, region: rg, status: st, keyword: kw, page: String(p), pageSize: String(ps) });
      const res = await fetch(`/api/admn/com/010000?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.success) setData(json.data);
    } catch {}
  }, [page, pageSize, status, keyword, period, region]);

  useEffect(() => {
    fetchAdminDashboard(1, pageSize, status, keyword, period, region);
  }, [period, region, status, pageSize]);

  const kpis = data?.kpis || { newOrderCnt: 0, bidApplyCnt: 0, bidRate: 0, finalConfirmedCnt: 0, matchRate: 0, totalFeeAmt: 0 };
  const regionalStats = data?.regionalStats || [];
  const commissionLedger = data?.commissionLedger || [];
  const orders = data?.orders || [];
  const pag = data?.pagination || { totalItems: 0, currentPage: page, totalPages: 1, pageSize };
  const maxBar = Math.max(10, ...regionalStats.map((r) => Math.max(r.regCnt, r.bidCnt, r.matchCnt)));

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] flex">
      {/* 좌측 네이비 사이드바 */}
      <aside className="fixed left-0 top-0 h-screen w-[260px] bg-[#003d9b] z-50 flex flex-col justify-between shadow-sm">
        <div className="flex flex-col">
          <div className="px-6 py-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#006a61] flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-[22px]">cleaning_services</span>
            </div>
            <div>
              <div className="text-lg font-bold text-white tracking-tight">쓸고딱고</div>
              <div className="text-[11px] font-semibold text-[#89f5e7] tracking-wider uppercase">ADMIN CONSOLE</div>
            </div>
          </div>
          <nav className="flex flex-col gap-1 px-3 mt-1">
            {[
              { label: '대시보드 홈', icon: 'dashboard', active: true },
              { label: '회원 관리', icon: 'group' },
              { label: '관리자 및 권한 관리', icon: 'admin_panel_settings' },
              { label: '공통 코드 관리', icon: 'code_blocks' },
              { label: '시공사용 상품 관리', icon: 'inventory_2' },
              { label: '지역별 매칭 현황', icon: 'handshake' },
              { label: '수수료 조회', icon: 'payments' },
            ].map((m) => (
              <button
                key={m.label}
                type="button"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors cursor-pointer text-left ${
                  m.active ? 'bg-[#006a61] text-white font-bold' : 'text-[#dae2ff] hover:bg-[#0052cc] hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="p-3 mb-2">
          <div className="bg-white/10 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[#006a61] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-white text-[18px]">person</span>
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-white truncate">최고관리자</div>
                <div className="text-[11px] text-[#b2c5ff] truncate">admin@sseuldak.com</div>
              </div>
            </div>
            <button type="button" onClick={() => { window.location.href = '/'; }} className="w-8 h-8 flex items-center justify-center text-[#b2c5ff] hover:text-white cursor-pointer" title="나가기">
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 우측 본문 */}
      <div className="pl-[260px] w-full flex flex-col">
        <header className="fixed top-0 left-[260px] right-0 h-16 bg-white z-40 flex items-center justify-between px-6 shadow-xs border-b border-slate-100">
          <div className="flex flex-col">
            <div className="flex items-center gap-1 text-[11px] text-slate-500">
              <span>홈</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-[#003d9b] font-bold">WEB-ADMN-COM-010000</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">통합 운영 대시보드</h1>
          </div>
          <div className="flex items-center gap-2.5">
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-slate-100 text-slate-800 text-xs font-semibold px-3 py-2 rounded-lg outline-none cursor-pointer">
              <option value="30d">최근 30일</option>
              <option value="7d">최근 7일</option>
              <option value="month">당월 전체</option>
            </select>
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="bg-slate-100 text-slate-800 text-xs font-semibold px-3 py-2 rounded-lg outline-none cursor-pointer">
              <option value="ALL">전체 지역</option>
              <option value="CAPITAL">수도권 (서울/경기/인천)</option>
              <option value="YEONGNAM">영남권</option>
              <option value="HONAM">호남/충청권</option>
            </select>
          </div>
        </header>

        <main className="pt-20 px-6 pb-12 flex flex-col gap-6">
          {/* 4대 KPI */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">금월 신규 청소용역 등록</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-bold text-[#003d9b]">{kpis.newOrderCnt.toLocaleString()}</span>
                    <span className="text-sm text-slate-500">건</span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-lg bg-slate-100 flex items-center justify-center text-[#003d9b]">
                  <span className="material-symbols-outlined text-[24px]">assignment_add</span>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">시공사 청약 신청 건수</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-bold text-slate-900">{kpis.bidApplyCnt.toLocaleString()}</span>
                    <span className="text-sm text-slate-500">건</span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-lg bg-teal-50 flex items-center justify-center text-[#006a61]">
                  <span className="material-symbols-outlined text-[24px]">engineering</span>
                </div>
              </div>
              <div className="mt-3 text-xs font-semibold text-[#006a61]">청약 전환율 {kpis.bidRate}%</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">최종 매칭 확정 건수</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-bold text-slate-900">{kpis.finalConfirmedCnt.toLocaleString()}</span>
                    <span className="text-sm text-slate-500">건</span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-lg bg-teal-50 flex items-center justify-center text-[#006a61]">
                  <span className="material-symbols-outlined text-[24px]">verified</span>
                </div>
              </div>
              <div className="mt-3 text-xs font-semibold text-[#006a61]">매칭 성공률 {kpis.matchRate}%</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">누적 플랫폼 정보 이용료</span>
                  <div className="text-2xl font-extrabold text-[#003d9b] mt-1">₩{kpis.totalFeeAmt.toLocaleString()}</div>
                </div>
                <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center text-[#003d9b]">
                  <span className="material-symbols-outlined text-[24px]">payments</span>
                </div>
              </div>
              <div className="mt-3 text-xs text-slate-500">건당 16,500원 기준 합산</div>
            </div>
          </section>

          {/* 지역별 차트 & 수수료 원장 */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100">
              <h2 className="text-base font-bold text-slate-900 mb-4">지역별 청소용역 등록 · 청약 · 매칭 현황</h2>
              <div className="space-y-3">
                {regionalStats.length === 0 ? (
                  <div className="text-sm text-slate-400 py-8 text-center">조회된 지역별 데이터가 없습니다.</div>
                ) : (
                  regionalStats.map((r) => (
                    <div key={r.regionNm} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{r.regionNm}</span>
                        <span>등록 {r.regCnt} / 청약 {r.bidCnt} / 매칭 {r.matchCnt}</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex gap-0.5">
                        <div className="bg-[#003d9b] h-full" style={{ width: `${(r.regCnt / maxBar) * 100}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 mb-3">지역별 · 청소 유형별 수수료 조회</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold">
                      <th className="py-2.5 px-3">지역명</th>
                      <th className="py-2.5 px-3 text-right">정기청소</th>
                      <th className="py-2.5 px-3 text-right">입주/이사</th>
                      <th className="py-2.5 px-3 text-right">계절가전</th>
                      <th className="py-2.5 px-3 text-right">합계</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commissionLedger.length === 0 ? (
                      <tr><td colSpan={5} className="py-6 text-center text-slate-400">정산 내역이 없습니다.</td></tr>
                    ) : (
                      commissionLedger.map((c) => (
                        <tr key={c.sidoNm} className="border-t border-slate-100">
                          <td className="py-2.5 px-3 font-semibold text-[#003d9b]">{c.sidoNm}</td>
                          <td className="py-2.5 px-3 text-right">₩{c.regularFee.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right">₩{c.moveinFee.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right">₩{c.applianceFee.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right font-bold">₩{c.totalFee.toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-teal-50 rounded-xl flex items-center justify-between text-[#006a61]">
                <span className="text-sm font-bold">전체 권역 총 정산 합계</span>
                <span className="text-lg font-extrabold">₩{Number(data?.totalCommissionAmt || 0).toLocaleString()}</span>
              </div>
            </div>
          </section>

          {/* 최근 발주 실시간 현황 테이블 */}
          <section className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col gap-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">최근 발주 및 시공사 선착순 매칭 실시간 현황</h2>
                <p className="text-xs text-slate-500">실시간 플랫폼 인입 청소의뢰 및 시공사 청약/체결 데이터스트림</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); fetchAdminDashboard(1, pageSize, status, keyword, period, region); } }}
                  placeholder="발주번호, 지역, 시공사명 검색"
                  className="bg-slate-100 text-xs px-3 py-2 rounded-lg outline-none w-56"
                />
                <button type="button" onClick={() => { setPage(1); fetchAdminDashboard(1, pageSize, status, keyword, period, region); }} className="px-3 py-2 rounded-lg bg-[#003d9b] text-white text-xs font-bold cursor-pointer">검색</button>
                <div className="inline-flex p-1 bg-slate-100 rounded-lg gap-1">
                  {[
                    { code: 'ALL', label: '전체' },
                    { code: 'BID_OPEN', label: '청약모집중' },
                    { code: 'CNTR_WAIT_FEE', label: '결제대기' },
                    { code: 'CNTR_FINAL_CONFIRMED', label: '최종확정' },
                    { code: 'SVC_COMPLETED', label: '시공완료' },
                  ].map((st) => (
                    <button
                      key={st.code}
                      type="button"
                      onClick={() => { setStatus(st.code); setPage(1); }}
                      className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                        status === st.code ? 'bg-white text-[#003d9b] shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold">
                    <th className="py-3 px-4">발주번호</th>
                    <th className="py-3 px-4">지역 / 상세주소</th>
                    <th className="py-3 px-4">청소유형</th>
                    <th className="py-3 px-4 text-right">확정대금</th>
                    <th className="py-3 px-4">매칭 시공사</th>
                    <th className="py-3 px-4 text-center">진행상태</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">조회된 발주 내역이 없습니다.</td></tr>
                  ) : (
                    orders.map((o) => (
                      <tr key={o.orderNo} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono font-semibold text-[#003d9b]">{o.orderNo}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{o.roadAddr}</div>
                          <div className="text-[11px] text-slate-500">{o.subInfo}</div>
                        </td>
                        <td className="py-3 px-4">{o.cleanCatNm}</td>
                        <td className="py-3 px-4 text-right font-bold">₩{o.proposedPrice.toLocaleString()}</td>
                        <td className="py-3 px-4 font-semibold">{o.serviceUserNm}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#003d9b] font-semibold">{o.statusNm}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span>페이지당 행 수:</span>
                <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="bg-slate-100 px-2 py-1 rounded">
                  <option value={5}>5개씩 보기</option>
                  <option value={10}>10개씩 보기</option>
                  <option value={20}>20개씩 보기</option>
                </select>
                <span>전체 <strong>{pag.totalItems}</strong> 건</span>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" disabled={pag.currentPage <= 1} onClick={() => { setPage(1); fetchAdminDashboard(1, pageSize, status, keyword, period, region); }} className="w-8 h-8 rounded hover:bg-slate-100 disabled:opacity-35 font-bold cursor-pointer">|&lt;</button>
                <button type="button" disabled={pag.currentPage <= 1} onClick={() => { const p = pag.currentPage - 1; setPage(p); fetchAdminDashboard(p, pageSize, status, keyword, period, region); }} className="w-8 h-8 rounded hover:bg-slate-100 disabled:opacity-35 font-bold cursor-pointer">&lt;</button>
                {Array.from({ length: pag.totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
                  <button key={p} type="button" onClick={() => { setPage(p); fetchAdminDashboard(p, pageSize, status, keyword, period, region); }} className={`w-8 h-8 rounded font-bold cursor-pointer ${p === pag.currentPage ? 'bg-[#003d9b] text-white' : 'hover:bg-slate-100'}`}>{p}</button>
                ))}
                <button type="button" disabled={pag.currentPage >= pag.totalPages} onClick={() => { const p = pag.currentPage + 1; setPage(p); fetchAdminDashboard(p, pageSize, status, keyword, period, region); }} className="w-8 h-8 rounded hover:bg-slate-100 disabled:opacity-35 font-bold cursor-pointer">&gt;</button>
                <button type="button" disabled={pag.currentPage >= pag.totalPages} onClick={() => { setPage(pag.totalPages); fetchAdminDashboard(pag.totalPages, pageSize, status, keyword, period, region); }} className="w-8 h-8 rounded hover:bg-slate-100 disabled:opacity-35 font-bold cursor-pointer">&gt;|</button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
