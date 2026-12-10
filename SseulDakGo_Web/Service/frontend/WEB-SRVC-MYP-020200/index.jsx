import React, { useState, useEffect, useCallback } from 'react';

export default function WebSrvcMyp020200({ userInfo, onNavigate }) {
  const serviceUserNo = userInfo?.USER_NO || '';
  const [activeTab, setActiveTab] = useState('STAFF');
  const [staffList, setStaffList] = useState([]);
  const [teamList, setTeamList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffSpecs, setStaffSpecs] = useState([]);
  const [staffCerts, setStaffCerts] = useState([]);

  const [staffForm, setStaffForm] = useState({
    STAFF_NM: '',
    PHONE_NO: '',
    EMAIL: '',
    ROLE_CD: 'WORKER',
    WORK_STATUS: 'ACTIVE',
    JOIN_DT: '',
    MEMO: '',
  });
  const [teamForm, setTeamForm] = useState({
    TEAM_NM: '',
    TEAM_DESC: '',
    LEADER_STAFF_NO: '',
    MEMBER_STAFF_NOS: [],
  });
  const [specCd, setSpecCd] = useState('REGULAR');
  const [certForm, setCertForm] = useState({
    DOC_TYPE_CD: 'LICENSE',
    CUSTOM_CERT_NM: '',
    ISSUER_NM: '',
    ISSUED_YM: '',
    SERVICE_CAT: 'REGULAR',
  });

  const loadAll = useCallback(async () => {
    if (!serviceUserNo) return;
    try {
      const res = await fetch(`/api/srvc/myp/020200?serviceUserNo=${encodeURIComponent(serviceUserNo)}`);
      const json = await res.json();
      if (res.ok && json?.success) {
        setStaffList(json.data?.staffList || []);
        setTeamList(json.data?.teamList || []);
      }
    } catch (e) {
      console.error(e);
    }
  }, [serviceUserNo]);

  const loadStaffDetail = useCallback(async (staffNo) => {
    if (!staffNo) return;
    try {
      const res = await fetch(`/api/srvc/myp/020200/staff-detail?staffNo=${encodeURIComponent(staffNo)}`);
      const json = await res.json();
      if (res.ok && json?.success) {
        setStaffSpecs(json.data?.specialties || []);
        setStaffCerts(json.data?.certs || []);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (selectedStaff?.STAFF_NO) loadStaffDetail(selectedStaff.STAFF_NO);
  }, [selectedStaff, loadStaffDetail]);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    if (!staffForm.STAFF_NM || !staffForm.PHONE_NO) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '직원명과 연락처를 입력하세요.');
      return;
    }
    const res = await fetch('/api/srvc/myp/020200/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceUserNo, ...staffForm }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', `직원이 등록되었습니다. (${json.data?.STAFF_NO})`);
      setStaffForm({ STAFF_NM: '', PHONE_NO: '', EMAIL: '', ROLE_CD: 'WORKER', WORK_STATUS: 'ACTIVE', JOIN_DT: '', MEMO: '' });
      loadAll();
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '직원 등록 실패');
    }
  };

  const handleDeleteStaff = async (staffNo) => {
    const res = await fetch(`/api/srvc/myp/020200/staff/${encodeURIComponent(staffNo)}`, { method: 'DELETE' });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '직원이 논리 삭제(DEL_YN=Y) 되었습니다.');
      if (selectedStaff?.STAFF_NO === staffNo) setSelectedStaff(null);
      loadAll();
    }
  };

  const handleAddSpec = async () => {
    if (!selectedStaff?.STAFF_NO) return;
    const res = await fetch('/api/srvc/myp/020200/specialty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerType: 'STAFF', ownerNo: selectedStaff.STAFF_NO, specialtyCd: specCd }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', '전문분야가 등록되었습니다.');
      loadStaffDetail(selectedStaff.STAFF_NO);
    } else {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', json?.message || '이미 등록된 전문분야입니다.');
    }
  };

  const handleDeleteSpec = async (specSeq) => {
    const res = await fetch(`/api/srvc/myp/020200/specialty/${specSeq}`, { method: 'DELETE' });
    if (res.ok) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '전문분야가 삭제(DEL_YN=Y) 되었습니다.');
      loadStaffDetail(selectedStaff.STAFF_NO);
    }
  };

  const handleAddCert = async () => {
    if (!selectedStaff?.STAFF_NO || !certForm.CUSTOM_CERT_NM) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '자격증/수료증/경력명을 입력하세요.');
      return;
    }
    const res = await fetch('/api/srvc/myp/020200/cert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerType: 'STAFF', ownerNo: selectedStaff.STAFF_NO, srvcNo: serviceUserNo, ...certForm }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', '자격·수료·경력이 등록되었습니다.');
      setCertForm({ DOC_TYPE_CD: 'LICENSE', CUSTOM_CERT_NM: '', ISSUER_NM: '', ISSUED_YM: '', SERVICE_CAT: 'REGULAR' });
      loadStaffDetail(selectedStaff.STAFF_NO);
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '중복된 내역입니다.');
    }
  };

  const handleDeleteCert = async (certSeq) => {
    const res = await fetch(`/api/srvc/myp/020200/cert/${certSeq}`, { method: 'DELETE' });
    if (res.ok) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '자격·수료·경력이 삭제(DEL_YN=Y) 되었습니다.');
      loadStaffDetail(selectedStaff.STAFF_NO);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamForm.TEAM_NM) {
      window.__openCommonMsgModal?.('MSG_INF_COM_00001', 'INF', '팀명을 입력하세요.');
      return;
    }
    const res = await fetch('/api/srvc/myp/020200/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceUserNo, ...teamForm }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      window.__openCommonMsgModal?.('MSG_SUC_COM_00002', 'SUC', `팀이 등록되었습니다. (${json.data?.TEAM_NO})`);
      setTeamForm({ TEAM_NM: '', TEAM_DESC: '', LEADER_STAFF_NO: '', MEMBER_STAFF_NOS: [] });
      loadAll();
    } else {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', json?.message || '팀 등록 실패');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8 pt-[96px] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">시공사 직원/팀 관리 (WEB-SRVC-MYP-020200)</h1>
          <p className="text-sm text-slate-500 mt-1">직원 등록(L+YYYYMM+순번), 팀장/팀원 구성, N개 전문분야 및 자격·수료·경력 관리</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setActiveTab('STAFF')} className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${activeTab === 'STAFF' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'}`}>직원 관리</button>
          <button type="button" onClick={() => setActiveTab('TEAM')} className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${activeTab === 'TEAM' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'}`}>팀 관리</button>
        </div>
      </div>

      {activeTab === 'STAFF' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-4">
            <h2 className="text-base font-bold text-slate-900">신규 직원 등록</h2>
            <form onSubmit={handleCreateStaff} className="grid grid-cols-2 gap-3">
              <input value={staffForm.STAFF_NM} onChange={(e) => setStaffForm({ ...staffForm, STAFF_NM: e.target.value })} placeholder="직원명 *" className="px-3 py-2 border rounded-xl text-sm" />
              <input value={staffForm.PHONE_NO} onChange={(e) => setStaffForm({ ...staffForm, PHONE_NO: e.target.value })} placeholder="연락처 *" className="px-3 py-2 border rounded-xl text-sm" />
              <select value={staffForm.ROLE_CD} onChange={(e) => setStaffForm({ ...staffForm, ROLE_CD: e.target.value })} className="px-3 py-2 border rounded-xl text-sm">
                <option value="ADMIN">관리자</option>
                <option value="LEADER">팀장</option>
                <option value="WORKER">작업자</option>
              </select>
              <select value={staffForm.WORK_STATUS} onChange={(e) => setStaffForm({ ...staffForm, WORK_STATUS: e.target.value })} className="px-3 py-2 border rounded-xl text-sm">
                <option value="ACTIVE">재직</option>
                <option value="LEAVE">휴직</option>
                <option value="RETIRED">퇴사</option>
              </select>
              <button type="submit" className="col-span-2 py-2.5 bg-primary text-white rounded-xl text-sm font-bold cursor-pointer">직원 등록</button>
            </form>

            <h3 className="text-sm font-bold text-slate-700 pt-2 border-t">등록된 직원 목록 ({staffList.length}명)</h3>
            <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto">
              {staffList.map((st) => (
                <div key={st.STAFF_NO} onClick={() => setSelectedStaff(st)} className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between ${selectedStaff?.STAFF_NO === st.STAFF_NO ? 'border-primary bg-sky-50' : 'border-slate-200'}`}>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{st.STAFF_NM} <span className="text-xs font-mono text-slate-500">({st.STAFF_NO})</span></div>
                    <div className="text-xs text-slate-500">{st.PHONE_NO} · {st.ROLE_CD} · {st.WORK_STATUS}</div>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); handleDeleteStaff(st.STAFF_NO); }} className="text-xs text-rose-600 px-2 py-1 rounded hover:bg-rose-50">삭제</button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-5">
            {selectedStaff ? (
              <>
                <div className="border-b pb-3">
                  <h2 className="text-base font-bold text-slate-900">{selectedStaff.STAFF_NM} ({selectedStaff.STAFF_NO}) 상세 관리</h2>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-bold text-slate-800">청소용역 전문분야 (N개 등록 / 논리삭제 후 재등록 가능)</h3>
                  <div className="flex gap-2">
                    <select value={specCd} onChange={(e) => setSpecCd(e.target.value)} className="px-3 py-1.5 border rounded-xl text-sm">
                      <option value="REGULAR">정기청소</option>
                      <option value="APPLIANCE">계절가전 분해케어</option>
                      <option value="MOVE_IN">입주·이사 청소</option>
                    </select>
                    <button type="button" onClick={handleAddSpec} className="px-4 py-1.5 bg-primary text-white rounded-xl text-sm font-semibold cursor-pointer">추가</button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {staffSpecs.map((sp) => (
                      <span key={sp.SPEC_SEQ} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-800 text-xs font-semibold">
                        {sp.SPECIALTY_CD}
                        <button type="button" onClick={() => handleDeleteSpec(sp.SPEC_SEQ)} className="text-rose-500 font-bold cursor-pointer">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t pt-4">
                  <h3 className="text-sm font-bold text-slate-800">자격증 · 수료증 · 경력 (N개 등록 / 논리삭제 후 재등록 가능)</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select value={certForm.DOC_TYPE_CD} onChange={(e) => setCertForm({ ...certForm, DOC_TYPE_CD: e.target.value })} className="px-2.5 py-1.5 border rounded-xl text-sm">
                      <option value="LICENSE">자격증</option>
                      <option value="COMPLETION">수료증</option>
                      <option value="CAREER">경력</option>
                    </select>
                    <input value={certForm.CUSTOM_CERT_NM} onChange={(e) => setCertForm({ ...certForm, CUSTOM_CERT_NM: e.target.value })} placeholder="자격/수료/경력명 *" className="px-2.5 py-1.5 border rounded-xl text-sm" />
                    <input value={certForm.ISSUER_NM} onChange={(e) => setCertForm({ ...certForm, ISSUER_NM: e.target.value })} placeholder="발급기관/근무처" className="px-2.5 py-1.5 border rounded-xl text-sm" />
                    <button type="button" onClick={handleAddCert} className="px-3 py-1.5 bg-primary text-white rounded-xl text-sm font-semibold cursor-pointer">등록</button>
                  </div>
                  <div className="flex flex-col gap-2 mt-1">
                    {staffCerts.map((ct) => (
                      <div key={ct.CERT_SEQ} className="p-2.5 rounded-xl bg-slate-50 border flex items-center justify-between text-xs">
                        <span><strong>[{ct.DOC_TYPE_CD}]</strong> {ct.CUSTOM_CERT_NM} ({ct.ISSUER_NM || '-'})</span>
                        <button type="button" onClick={() => handleDeleteCert(ct.CERT_SEQ)} className="text-rose-600 font-semibold cursor-pointer">삭제</button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400">좌측 목록에서 직원을 선택하면 전문분야 및 자격·수료·경력을 관리할 수 있습니다.</div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-4">
            <h2 className="text-base font-bold text-slate-900">팀 등록 (팀장/팀원)</h2>
            <form onSubmit={handleCreateTeam} className="flex flex-col gap-3">
              <input value={teamForm.TEAM_NM} onChange={(e) => setTeamForm({ ...teamForm, TEAM_NM: e.target.value })} placeholder="팀명 *" className="px-3 py-2 border rounded-xl text-sm" />
              <input value={teamForm.TEAM_DESC} onChange={(e) => setTeamForm({ ...teamForm, TEAM_DESC: e.target.value })} placeholder="팀 설명" className="px-3 py-2 border rounded-xl text-sm" />
              <select value={teamForm.LEADER_STAFF_NO} onChange={(e) => setTeamForm({ ...teamForm, LEADER_STAFF_NO: e.target.value })} className="px-3 py-2 border rounded-xl text-sm">
                <option value="">팀장 선택</option>
                {staffList.map((st) => (
                  <option key={st.STAFF_NO} value={st.STAFF_NO}>{st.STAFF_NM} ({st.STAFF_NO})</option>
                ))}
              </select>
              <button type="submit" className="py-2.5 bg-primary text-white rounded-xl text-sm font-bold cursor-pointer">팀 등록</button>
            </form>
          </div>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-3">
            <h2 className="text-base font-bold text-slate-900">등록된 팀 목록 ({teamList.length}개)</h2>
            {teamList.map((tm) => (
              <div key={tm.TEAM_NO} className="p-3 rounded-xl border flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900">{tm.TEAM_NM} <span className="text-xs font-mono text-slate-500">({tm.TEAM_NO})</span></div>
                  <div className="text-xs text-slate-500">{tm.TEAM_DESC || '-'} · 팀장: {tm.LEADER_STAFF_NO || '미지정'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
