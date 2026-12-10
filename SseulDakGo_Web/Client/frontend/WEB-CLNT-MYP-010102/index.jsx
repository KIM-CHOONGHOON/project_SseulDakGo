/**
 * ============================================================================
 * [프론트엔드 모달] 화면 ID: WEB-CLNT-MYP-010102 (건물 및 객실 관리 모달)
 * 파일 경로: SseulDakGo_Web/Client/frontend/WEB-CLNT-MYP-010102/index.jsx
 * 연동 API : GET/POST/PUT/DELETE /api/clnt/myp/010102
 * ============================================================================
 */
import React, { useEffect, useState, useCallback } from 'react';

const createEmptyRoom = () => ({
  roomNumber: '',
  pyeongStruct: '',
  roomCnt: 1,
  bathCnt: 1,
});

export default function WebClntMyp010102Modal({ isOpen, userNo, onClose, onSaved }) {
  const [buildings, setBuildings] = useState([]);
  const [editingBldgNo, setEditingBldgNo] = useState(null);
  const [zipCd, setZipCd] = useState('');
  const [roadAddr, setRoadAddr] = useState('');
  const [detailAddr, setDetailAddr] = useState('');
  const [mainAddrYn, setMainAddrYn] = useState('N');
  const [rooms, setRooms] = useState([createEmptyRoom()]);
  const [roomPage, setRoomPage] = useState(1);
  const [bldgPage, setBldgPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const fetchBuildings = useCallback(async () => {
    if (!userNo) return;
    try {
      const res = await fetch(`/api/clnt/myp/010102?userNo=${encodeURIComponent(userNo)}`);
      const data = await res.json();
      if (data?.success) {
        setBuildings(Array.isArray(data.items) ? data.items : []);
      }
    } catch (err) {
      console.error('[WEB-CLNT-MYP-010102] 조회 오류:', err);
    }
  }, [userNo]);

  useEffect(() => {
    if (isOpen) {
      fetchBuildings();
    }
  }, [isOpen, fetchBuildings]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingBldgNo(null);
    setZipCd('');
    setRoadAddr('');
    setDetailAddr('');
    setMainAddrYn('N');
    setRooms([createEmptyRoom()]);
    setRoomPage(1);
  };

  const handleAddressSearch = () => {
    if (window.daum?.Postcode) {
      new window.daum.Postcode({
        oncomplete: (data) => {
          setZipCd(data.zonecode || '');
          setRoadAddr(data.roadAddress || data.jibunAddress || '');
        },
      }).open();
    } else {
      setZipCd('06234');
      setRoadAddr('서울특별시 강남구 테헤란로 152');
    }
  };

  const handleRoomChange = (idx, field, val) => {
    setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  };

  const handleResetRoomRow = (idx) => {
    setRooms((prev) => prev.map((r, i) => (i === idx ? createEmptyRoom() : r)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!zipCd.trim() || !roadAddr.trim()) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '우편번호와 기본 도로명 주소를 입력해 주세요.');
      return;
    }
    const validRooms = rooms.filter((r) => String(r.roomNumber || '').trim() || String(r.pyeongStruct || '').trim());
    if (validRooms.length === 0) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '최소 1개 이상의 객실 정보를 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/clnt/myp/010102', {
        method: editingBldgNo ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bldgNo: editingBldgNo,
          userNo,
          zipCd,
          roadAddr,
          detailAddr,
          mainAddrYn,
          rooms: validRooms,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        window.__openCommonMsgModal?.(
          editingBldgNo ? 'MSG_SUC_COM_00002' : 'MSG_SUC_COM_00001',
          'SUC',
          editingBldgNo ? '정상적으로 수정되었습니다.' : '정상적으로 등록되었습니다.'
        );
        resetForm();
        fetchBuildings();
        onSaved?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditBuilding = (b) => {
    setEditingBldgNo(b.BLDG_NO);
    setZipCd(b.ZIP_CD || '');
    setRoadAddr(b.ROAD_ADDR || '');
    setDetailAddr(b.DETAIL_ADDR || '');
    setMainAddrYn(b.MAIN_ADDR_YN === 'Y' ? 'Y' : 'N');
    const mappedRooms = (b.rooms || []).map((r) => ({
      roomNumber: r.ROOM_NUM || '',
      pyeongStruct: r.PYEONG_STRUCT || '',
      roomCnt: Number(r.ROOM_CNT || 1),
      bathCnt: Number(r.BATH_CNT || 1),
    }));
    setRooms(mappedRooms.length > 0 ? mappedRooms : [createEmptyRoom()]);
    setRoomPage(1);
  };

  const handleDeleteBuilding = async (bldgNo) => {
    try {
      const res = await fetch(`/api/clnt/myp/010102?bldgNo=${encodeURIComponent(bldgNo)}&userNo=${encodeURIComponent(userNo)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data?.success) {
        if (editingBldgNo === bldgNo) resetForm();
        fetchBuildings();
        onSaved?.();
      }
    } catch (err) {
      console.error('[WEB-CLNT-MYP-010102] 삭제 오류:', err);
    }
  };

  const roomTotalPages = Math.max(1, Math.ceil(rooms.length / 5));
  const pagedRooms = rooms.slice((roomPage - 1) * 5, roomPage * 5);

  const bldgTotalPages = Math.max(1, Math.ceil(buildings.length / 5));
  const pagedBuildings = buildings.slice((bldgPage - 1) * 5, bldgPage * 5);

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border-2 border-[#003d9b] overflow-hidden my-auto" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-lg font-bold text-slate-900">건물 및 객실 관리</h1>
            <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">
              WEB-CLNT-MYP-010102
            </span>
          </div>
          <button type="button" onClick={() => onClose?.()} className="p-1.5 rounded-lg bg-slate-100 border-2 border-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[calc(100vh-11rem)] overflow-y-auto">
          {/* Section 1: 건물 및 객실 등록/수정 */}
          <section className="bg-white border-2 border-[#003d9b] rounded-xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#003d9b] text-[20px]">domain_add</span>
                1. 건물 및 객실 등록/수정
              </h2>
              {editingBldgNo && (
                <span className="text-xs font-bold bg-blue-50 text-[#003d9b] px-2.5 py-0.5 rounded-full">수정 모드</span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3.5">
                <div className="flex flex-col md:flex-row md:items-end gap-3">
                  <div className="w-full md:w-44">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">우편번호</label>
                    <input value={zipCd} onChange={(e) => setZipCd(e.target.value)} placeholder="06234" className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
                  </div>
                  <div className="shrink-0">
                    <button type="button" onClick={handleAddressSearch} className="w-full md:w-auto bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer">
                      <span className="material-symbols-outlined text-[18px]">search</span>
                      주소검색
                    </button>
                  </div>
                  <div className="flex-1 md:pl-3 pb-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input type="checkbox" checked={mainAddrYn === 'Y'} onChange={(e) => setMainAddrYn(e.target.checked ? 'Y' : 'N')} className="w-4 h-4 rounded text-[#003d9b]" />
                      <span className="text-xs font-bold text-slate-900">주로 요청하는 주소</span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5 pl-6">전체 건물 중 1개만 지정 가능</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">기본 도로명 주소</label>
                    <input value={roadAddr} readOnly className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-600 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">상세 주소</label>
                    <input value={detailAddr} onChange={(e) => setDetailAddr(e.target.value)} placeholder="동, 호수 등 상세 주소 입력" className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
                  </div>
                </div>
              </div>

              {/* Multi-Room Dynamic List */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#003d9b] text-[18px]">meeting_room</span>
                    객실(호실) 목록
                  </span>
                  <button
                    type="button"
                    onClick={() => setRooms((prev) => [...prev, createEmptyRoom()])}
                    className="text-xs font-bold text-white bg-[#003d9b] border-2 border-[#003d9b] px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    + 객실 행 추가
                  </button>
                </div>

                <div className="space-y-2.5">
                  {pagedRooms.map((rm, idx) => {
                    const realIdx = (roomPage - 1) * 5 + idx;
                    return (
                      <div key={realIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-white p-2.5 rounded-lg border border-[#003d9b]">
                        <div className="sm:col-span-2">
                          <input value={rm.roomNumber} onChange={(e) => handleRoomChange(realIdx, 'roomNumber', e.target.value)} placeholder="객실번호 (예: 301호)" className="w-full border border-[#003d9b] rounded-lg px-3 py-1.5 text-xs" />
                        </div>
                        <div className="sm:col-span-4">
                          <input value={rm.pyeongStruct} onChange={(e) => handleRoomChange(realIdx, 'pyeongStruct', e.target.value)} placeholder="평형/구조 (예: 12평 / 원룸형)" className="w-full border border-[#003d9b] rounded-lg px-3 py-1.5 text-xs" />
                        </div>
                        <div className="sm:col-span-2">
                          <select value={rm.roomCnt} onChange={(e) => handleRoomChange(realIdx, 'roomCnt', Number(e.target.value))} className="w-full border border-[#003d9b] rounded-lg px-2 py-1.5 text-xs">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>방 {n}</option>)}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <select value={rm.bathCnt} onChange={(e) => handleRoomChange(realIdx, 'bathCnt', Number(e.target.value))} className="w-full border border-[#003d9b] rounded-lg px-2 py-1.5 text-xs">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>화장실 {n}</option>)}
                          </select>
                        </div>
                        <div className="sm:col-span-2 flex justify-end sm:justify-center">
                          <button type="button" onClick={() => handleResetRoomRow(realIdx)} className="bg-slate-100 border-2 border-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer">
                            초기화
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Room Pagination */}
                <div className="flex items-center justify-end gap-1 pt-1">
                  <span className="text-[11px] text-slate-500 mr-2">페이지당 최대 5건</span>
                  {Array.from({ length: roomTotalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setRoomPage(p)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-lg border-2 cursor-pointer ${
                        roomPage === p ? 'bg-[#003d9b] border-[#003d9b] text-white' : 'bg-slate-100 border-slate-100 text-slate-700'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="button" onClick={resetForm} className="bg-slate-100 border-2 border-slate-100 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer">
                  초기화
                </button>
                <button type="submit" disabled={submitting} className="bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold px-5 py-2.5 rounded-lg cursor-pointer disabled:opacity-50">
                  {editingBldgNo ? '건물 수정 완료' : '건물 등록'}
                </button>
              </div>
            </form>
          </section>

          {/* Section 2: 등록된 건물 및 객실 목록 */}
          <section className="bg-white border-2 border-[#003d9b] rounded-xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#003d9b] text-[20px]">apartment</span>
                2. 등록된 건물 및 객실 목록
              </h2>
              <span className="text-xs font-semibold text-slate-500">총 {buildings.length}건</span>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
              {pagedBuildings.length === 0 ? (
                <p className="text-center py-8 text-xs text-slate-500">등록된 건물 및 객실이 없습니다.</p>
              ) : (
                pagedBuildings.map((b) => (
                  <div key={b.BLDG_NO} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-[#003d9b] rounded-xl">
                    <div className="min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {b.MAIN_ADDR_YN === 'Y' && (
                          <span className="text-[11px] bg-blue-50 text-[#003d9b] px-2 py-0.5 rounded-full font-bold">주 주소</span>
                        )}
                        <span className="font-mono text-xs text-slate-500">[{b.ZIP_CD}]</span>
                        <span className="text-sm font-bold text-slate-900">{b.ROAD_ADDR}</span>
                        <span className="text-xs text-slate-600">{b.DETAIL_ADDR}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(b.rooms || []).map((r, rIdx) => (
                          <span key={rIdx} className="inline-flex items-center text-[11px] bg-teal-50 text-teal-800 px-2.5 py-1 rounded-full font-semibold">
                            {r.ROOM_NUM} · {r.PYEONG_STRUCT} · 방 {r.ROOM_CNT || 1} / 화장실 {r.BATH_CNT || 1}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => handleEditBuilding(b)} className="bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer">
                        수정
                      </button>
                      <button type="button" onClick={() => handleDeleteBuilding(b.BLDG_NO)} className="bg-rose-50 border-2 border-rose-50 text-rose-600 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer">
                        삭제
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-end gap-1 pt-3">
              <span className="text-[11px] text-slate-500 mr-2">페이지당 최대 5건</span>
              {Array.from({ length: bldgTotalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setBldgPage(p)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border-2 cursor-pointer ${
                    bldgPage === p ? 'bg-[#003d9b] border-[#003d9b] text-white' : 'bg-slate-100 border-slate-100 text-slate-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-200 bg-white">
          <button type="button" onClick={() => onClose?.()} className="bg-slate-100 border-2 border-slate-100 text-slate-700 text-xs font-bold px-5 py-2.5 rounded-lg cursor-pointer">
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
