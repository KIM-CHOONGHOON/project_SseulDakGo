import React, { useState, useEffect, useCallback } from 'react';

export default function WebAdmnSys010100() {
  const [groupKeyword, setGroupKeyword] = useState('');
  const [groupUseYn, setGroupUseYn] = useState('ALL');
  const [selectedGrpId, setSelectedGrpId] = useState('');
  const [detailKeyword, setDetailKeyword] = useState('');
  const [detailUseYn, setDetailUseYn] = useState('ALL');

  const [summary, setSummary] = useState({ totalGroups: 0, activeGroups: 0, totalCodes: 0, activeCodes: 0 });
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(false);

  // 그룹 모달 상태
  const [groupModal, setGroupModal] = useState(null); // { mode: 'CREATE_GROUP'|'UPDATE_GROUP', form: {...} }
  // 상세 코드 모달 상태
  const [detailModal, setDetailModal] = useState(null); // { mode: 'CREATE_DETAIL'|'UPDATE_DETAIL', form: {...} }
  // 연쇄 삭제 확인 모달
  const [cascadeConfirm, setCascadeConfirm] = useState(null); // { targetType, grpId, codeId, childCount, message }
  const [toast, setToast] = useState('');

  const fetchCodes = useCallback(async (overrideGrpId) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        groupKeyword,
        groupUseYn,
        selectedGrpId: overrideGrpId !== undefined ? overrideGrpId : selectedGrpId,
        detailKeyword,
        detailUseYn,
      });
      const res = await fetch(`/api/admn/sys/010100?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.success) {
        setSummary(json.data.summary || { totalGroups: 0, activeGroups: 0, totalCodes: 0, activeCodes: 0 });
        setGroups(json.data.groups || []);
        setSelectedGroup(json.data.selectedGroup || null);
        setDetails(json.data.details || []);
        if (!selectedGrpId && json.data.selectedGroup?.GRP_CD) {
          setSelectedGrpId(json.data.selectedGroup.GRP_CD);
        }
      }
    } catch {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '공통 코드 조회 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [groupKeyword, groupUseYn, selectedGrpId, detailKeyword, detailUseYn]);

  useEffect(() => {
    fetchCodes();
  }, [groupUseYn, detailUseYn, selectedGrpId]);

  const handleSaveGroup = async (e) => {
    e.preventDefault();
    if (!groupModal) return;
    const isCreate = groupModal.mode === 'CREATE_GROUP';
    const res = await fetch('/api/admn/sys/010100', {
      method: isCreate ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: groupModal.mode, ...groupModal.form }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', json.message || '저장되었습니다.');
      const nextGrp = groupModal.form.GRP_CD?.toUpperCase();
      setGroupModal(null);
      if (isCreate && nextGrp) setSelectedGrpId(nextGrp);
      fetchCodes(isCreate && nextGrp ? nextGrp : selectedGrpId);
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '저장에 실패했습니다.');
    }
  };

  const handleSaveDetail = async (e) => {
    e.preventDefault();
    if (!detailModal) return;
    const isCreate = detailModal.mode === 'CREATE_DETAIL';
    const res = await fetch('/api/admn/sys/010100', {
      method: isCreate ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: detailModal.mode, ...detailModal.form }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', json.message || '저장되었습니다.');
      setDetailModal(null);
      fetchCodes();
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '저장에 실패했습니다.');
    }
  };

  const handleDelete = async (targetType, grpId, codeId = '', cascade = false) => {
    const res = await fetch('/api/admn/sys/010100', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetType, grpId, codeId, cascade }),
    });
    const json = await res.json();
    if (res.status === 409 && json?.errorCode === 'REQUIRE_CASCADE_CONFIRM') {
      setCascadeConfirm({
        targetType,
        grpId,
        codeId,
        childCount: json.childCount,
        message: json.message,
      });
      return;
    }
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', json.message || '삭제되었습니다.');
      setCascadeConfirm(null);
      if (targetType === 'GROUP' && grpId === selectedGrpId) {
        setSelectedGrpId('');
        fetchCodes('');
      } else {
        fetchCodes();
      }
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '삭제에 실패했습니다.');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#003d9b] text-white px-4 py-2.5 rounded-xl shadow-lg text-sm font-semibold">
          {toast}
        </div>
      )}

      {/* 상단 헤더 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#191c1e] tracking-tight">공통 코드 및 계층형 분류 관리</h1>
          <p className="text-xs text-[#434654] mt-1">시스템 전역 공통 코드 그룹(TB_COM_CODE_GRP) 및 계층형 상세 코드(TB_COM_CODE)를 관리합니다.</p>
        </div>
        <button
          type="button"
          onClick={() => fetchCodes()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#c3c6d6] text-xs font-semibold text-[#191c1e] hover:bg-[#f2f4f6] cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">refresh</span>
          새로고침
        </button>
      </div>

      {/* KPI 요약 바 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '전체 코드 그룹', value: summary.totalGroups, icon: 'folder_copy', color: 'text-[#003d9b]' },
          { label: '활성 코드 그룹', value: summary.activeGroups, icon: 'check_circle', color: 'text-[#006a61]' },
          { label: '전체 상세 코드', value: summary.totalCodes, icon: 'account_tree', color: 'text-[#003d9b]' },
          { label: '활성 상세 코드', value: summary.activeCodes, icon: 'verified', color: 'text-[#006a61]' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl p-4 border border-[#e0e3e5] shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#434654]">{kpi.label}</div>
              <div className={`text-2xl font-extrabold mt-1 ${kpi.color}`}>{kpi.value}</div>
            </div>
            <span className={`material-symbols-outlined text-[28px] opacity-80 ${kpi.color}`}>{kpi.icon}</span>
          </div>
        ))}
      </div>

      {/* 2단 마스터-디테일 레이아웃 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 좌측 패널: 코드 그룹 목록 */}
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#e0e3e5] shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#e0e3e5] flex items-center justify-between gap-2 bg-[#f7f9fb]">
            <div className="font-bold text-sm text-[#191c1e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#003d9b] text-[18px]">folder_open</span>
              코드 그룹 목록 ({groups.length})
            </div>
            <button
              type="button"
              onClick={() => setGroupModal({ mode: 'CREATE_GROUP', form: { GRP_CD: '', GRP_NM: '', USE_YN: 'Y', RMK: '' } })}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#003d9b] text-white text-xs font-bold hover:bg-[#002e7a] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">add</span>
              신규 그룹
            </button>
          </div>

          <div className="p-3 border-b border-[#e0e3e5] flex gap-2">
            <input
              type="text"
              value={groupKeyword}
              onChange={(e) => setGroupKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchCodes()}
              placeholder="그룹 코드 / 그룹명 검색"
              className="flex-1 px-3 py-1.5 text-xs border border-[#c3c6d6] rounded-lg focus:outline-none focus:border-[#003d9b]"
            />
            <select
              value={groupUseYn}
              onChange={(e) => setGroupUseYn(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-[#c3c6d6] rounded-lg bg-white"
            >
              <option value="ALL">전체</option>
              <option value="Y">사용(Y)</option>
              <option value="N">미사용(N)</option>
            </select>
            <button
              type="button"
              onClick={() => fetchCodes()}
              className="px-3 py-1.5 rounded-lg bg-[#eceef0] text-xs font-semibold text-[#191c1e] hover:bg-[#e0e3e5] cursor-pointer"
            >
              검색
            </button>
          </div>

          <div className="divide-y divide-[#eceef0] max-h-[540px] overflow-y-auto">
            {groups.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#737685]">조회된 코드 그룹이 없습니다.</div>
            ) : (
              groups.map((g) => {
                const isSelected = selectedGroup?.GRP_CD === g.GRP_CD;
                return (
                  <div
                    key={g.GRP_CD}
                    onClick={() => setSelectedGrpId(g.GRP_CD)}
                    className={`p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#dae2ff]/50 border-l-4 border-l-[#003d9b]' : 'hover:bg-[#f7f9fb]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#003d9b]">{g.GRP_CD}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${g.USE_YN === 'Y' ? 'bg-[#86f2e4] text-[#005049]' : 'bg-[#e0e3e5] text-[#434654]'}`}>
                          {g.USE_YN === 'Y' ? '사용' : '미사용'}
                        </span>
                        <span className="text-[11px] text-[#737685]">({g.CODE_CNT || 0}건)</span>
                      </div>
                      <div className="text-sm font-semibold text-[#191c1e] truncate mt-0.5">{g.GRP_NM}</div>
                      {g.RMK && <div className="text-[11px] text-[#737685] truncate">{g.RMK}</div>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setGroupModal({ mode: 'UPDATE_GROUP', form: { GRP_CD: g.GRP_CD, GRP_NM: g.GRP_NM, USE_YN: g.USE_YN, RMK: g.RMK || '' } })}
                        className="p-1.5 rounded-lg text-[#434654] hover:bg-[#e6e8ea] cursor-pointer"
                        title="그룹 수정"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete('GROUP', g.GRP_CD)}
                        className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
                        title="그룹 삭제"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 우측 패널: 계층형 상세 코드 목록 */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#e0e3e5] shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#e0e3e5] flex flex-wrap items-center justify-between gap-2 bg-[#f7f9fb]">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#006a61] text-[18px]">account_tree</span>
              <span className="font-bold text-sm text-[#191c1e]">상세 코드 목록</span>
              {selectedGroup && (
                <span className="px-2 py-0.5 rounded-full bg-[#003d9b] text-white text-[11px] font-bold">
                  {selectedGroup.GRP_CD} · {selectedGroup.GRP_NM}
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={!selectedGroup}
              onClick={() =>
                setDetailModal({
                  mode: 'CREATE_DETAIL',
                  form: {
                    GRP_CD: selectedGroup?.GRP_CD || '',
                    COM_CD: '',
                    COM_NM: '',
                    PARENT_COM_CD: '',
                    ATTR_VAL1: '',
                    ATTR_VAL2: '',
                    SORT_ORD: details.length + 1,
                    USE_YN: 'Y',
                  },
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#006a61] text-white text-xs font-bold hover:bg-[#005049] disabled:opacity-40 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">add</span>
              신규 상세 코드
            </button>
          </div>

          <div className="p-3 border-b border-[#e0e3e5] flex gap-2">
            <input
              type="text"
              value={detailKeyword}
              onChange={(e) => setDetailKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchCodes()}
              placeholder="상세 코드 / 코드명 검색"
              className="flex-1 px-3 py-1.5 text-xs border border-[#c3c6d6] rounded-lg focus:outline-none focus:border-[#003d9b]"
            />
            <select
              value={detailUseYn}
              onChange={(e) => setDetailUseYn(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-[#c3c6d6] rounded-lg bg-white"
            >
              <option value="ALL">전체</option>
              <option value="Y">사용(Y)</option>
              <option value="N">미사용(N)</option>
            </select>
            <button
              type="button"
              onClick={() => fetchCodes()}
              className="px-3 py-1.5 rounded-lg bg-[#eceef0] text-xs font-semibold text-[#191c1e] hover:bg-[#e0e3e5] cursor-pointer"
            >
              검색
            </button>
          </div>

          <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#f2f4f6] text-[11px] font-bold text-[#434654] uppercase sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">상세 코드 (계층)</th>
                  <th className="py-2.5 px-3">코드명</th>
                  <th className="py-2.5 px-3">상위 코드</th>
                  <th className="py-2.5 px-3 text-center">정렬</th>
                  <th className="py-2.5 px-3 text-center">상태</th>
                  <th className="py-2.5 px-3 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef0] text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#737685]">불러오는 중...</td>
                  </tr>
                ) : details.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#737685]">등록된 상세 코드가 없습니다.</td>
                  </tr>
                ) : (
                  details.map((d) => {
                    const lvl = Number(d.CODE_LVL || 1);
                    return (
                      <tr key={d.COM_CD} className="hover:bg-[#f7f9fb]">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#003d9b]">
                          <div className="flex items-center gap-1" style={{ paddingLeft: `${(lvl - 1) * 16}px` }}>
                            {lvl > 1 && <span className="material-symbols-outlined text-[14px] text-[#737685]">subdirectory_arrow_right</span>}
                            <span>{d.COM_CD}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#191c1e]">{d.COM_NM}</td>
                        <td className="py-2.5 px-3 font-mono text-[#434654]">{d.PARENT_COM_CD || '-'}</td>
                        <td className="py-2.5 px-3 text-center">{d.SORT_ORD}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.USE_YN === 'Y' ? 'bg-[#86f2e4] text-[#005049]' : 'bg-[#e0e3e5] text-[#434654]'}`}>
                            {d.USE_YN === 'Y' ? '사용' : '미사용'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setDetailModal({
                                  mode: 'UPDATE_DETAIL',
                                  form: {
                                    GRP_CD: d.GRP_CD,
                                    COM_CD: d.COM_CD,
                                    COM_NM: d.COM_NM,
                                    PARENT_COM_CD: d.PARENT_COM_CD || '',
                                    ATTR_VAL1: d.ATTR_VAL1 || '',
                                    ATTR_VAL2: d.ATTR_VAL2 || '',
                                    SORT_ORD: d.SORT_ORD || 1,
                                    USE_YN: d.USE_YN || 'Y',
                                  },
                                })
                              }
                              className="p-1 rounded text-[#434654] hover:bg-[#e6e8ea] cursor-pointer"
                              title="수정"
                            >
                              <span className="material-symbols-outlined text-[16px]">edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete('DETAIL', d.GRP_CD, d.COM_CD)}
                              className="p-1 rounded text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
                              title="삭제"
                            >
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 그룹 등록/수정 모달 */}
      {groupModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleSaveGroup} className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4">
            <h2 className="text-base font-extrabold text-[#191c1e]">
              {groupModal.mode === 'CREATE_GROUP' ? '신규 코드 그룹 등록' : '코드 그룹 수정'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#434654] mb-1">그룹 코드 (GRP_CD)</label>
                <input
                  type="text"
                  required
                  disabled={groupModal.mode === 'UPDATE_GROUP'}
                  value={groupModal.form.GRP_CD}
                  onChange={(e) => setGroupModal({ ...groupModal, form: { ...groupModal.form, GRP_CD: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg disabled:bg-[#f2f4f6]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">그룹명 (GRP_NM)</label>
                <input
                  type="text"
                  required
                  value={groupModal.form.GRP_NM}
                  onChange={(e) => setGroupModal({ ...groupModal, form: { ...groupModal.form, GRP_NM: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">사용여부</label>
                <select
                  value={groupModal.form.USE_YN}
                  onChange={(e) => setGroupModal({ ...groupModal, form: { ...groupModal.form, USE_YN: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                >
                  <option value="Y">사용 (Y)</option>
                  <option value="N">미사용 (N)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">비고 (RMK)</label>
                <input
                  type="text"
                  value={groupModal.form.RMK}
                  onChange={(e) => setGroupModal({ ...groupModal, form: { ...groupModal.form, RMK: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setGroupModal(null)} className="px-4 py-2 rounded-lg bg-[#eceef0] text-xs font-bold cursor-pointer">취소</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#003d9b] text-white text-xs font-bold cursor-pointer">저장</button>
            </div>
          </form>
        </div>
      )}

      {/* 상세 코드 등록/수정 모달 */}
      {detailModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleSaveDetail} className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4">
            <h2 className="text-base font-extrabold text-[#191c1e]">
              {detailModal.mode === 'CREATE_DETAIL' ? '신규 상세 코드 등록' : '상세 코드 수정'}
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#434654] mb-1">그룹 코드</label>
                <input type="text" disabled value={detailModal.form.GRP_CD} className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg bg-[#f2f4f6]" />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">상세 코드 (COM_CD)</label>
                <input
                  type="text"
                  required
                  disabled={detailModal.mode === 'UPDATE_DETAIL'}
                  value={detailModal.form.COM_CD}
                  onChange={(e) => setDetailModal({ ...detailModal, form: { ...detailModal.form, COM_CD: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg disabled:bg-[#f2f4f6]"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-bold text-[#434654] mb-1">코드명 (COM_NM)</label>
                <input
                  type="text"
                  required
                  value={detailModal.form.COM_NM}
                  onChange={(e) => setDetailModal({ ...detailModal, form: { ...detailModal.form, COM_NM: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">상위 코드 (PARENT_COM_CD)</label>
                <input
                  type="text"
                  value={detailModal.form.PARENT_COM_CD}
                  onChange={(e) => setDetailModal({ ...detailModal, form: { ...detailModal.form, PARENT_COM_CD: e.target.value } })}
                  placeholder="최상위면 비움"
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">정렬순서</label>
                <input
                  type="number"
                  value={detailModal.form.SORT_ORD}
                  onChange={(e) => setDetailModal({ ...detailModal, form: { ...detailModal.form, SORT_ORD: Number(e.target.value) } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">속성값 1</label>
                <input
                  type="text"
                  value={detailModal.form.ATTR_VAL1}
                  onChange={(e) => setDetailModal({ ...detailModal, form: { ...detailModal.form, ATTR_VAL1: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#434654] mb-1">사용여부</label>
                <select
                  value={detailModal.form.USE_YN}
                  onChange={(e) => setDetailModal({ ...detailModal, form: { ...detailModal.form, USE_YN: e.target.value } })}
                  className="w-full px-3 py-2 border border-[#c3c6d6] rounded-lg"
                >
                  <option value="Y">사용 (Y)</option>
                  <option value="N">미사용 (N)</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDetailModal(null)} className="px-4 py-2 rounded-lg bg-[#eceef0] text-xs font-bold cursor-pointer">취소</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#006a61] text-white text-xs font-bold cursor-pointer">저장</button>
            </div>
          </form>
        </div>
      )}

      {/* 연쇄 삭제 확인 모달 */}
      {cascadeConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-[#ba1a1a] font-extrabold text-sm">
              <span className="material-symbols-outlined">warning</span>
              연쇄 삭제 확인
            </div>
            <p className="text-xs text-[#434654] leading-relaxed">{cascadeConfirm.message}</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCascadeConfirm(null)} className="px-4 py-2 rounded-lg bg-[#eceef0] text-xs font-bold cursor-pointer">취소</button>
              <button
                type="button"
                onClick={() => handleDelete(cascadeConfirm.targetType, cascadeConfirm.grpId, cascadeConfirm.codeId, true)}
                className="px-4 py-2 rounded-lg bg-[#ba1a1a] text-white text-xs font-bold cursor-pointer"
              >
                일괄 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
