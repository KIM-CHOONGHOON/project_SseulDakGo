import React, { useState, useEffect } from 'react';

const APPLIANCE_TEMPLATES = [
  { id: 'wall_ac', category: '에어컨', catType: 'ac', name: '벽걸이형 에어컨', desc: '원룸/침실용 냉각핀 고압세척', unitLabel: '평형', defaultSpec: 6, basePrice: 70000 },
  { id: 'stand_ac', category: '에어컨', catType: 'ac', name: '스탠드형 에어컨', desc: '거실/매장용 완전분해 살균', unitLabel: '평형', defaultSpec: 18, basePrice: 110000 },
  { id: 'ceiling_ac', category: '에어컨', catType: 'ac', name: '천장형 시스템 에어컨', desc: '1Way / 4Way 드레인판 분해세척', unitLabel: '평형', defaultSpec: 25, basePrice: 130000 },
  { id: 'top_washer', category: '세탁기·건조기', catType: 'washer', name: '일반 통돌이 세탁기', desc: '10~22kg 세탁조 분해 통살균', unitLabel: 'kg', defaultSpec: 15, basePrice: 85000 },
  { id: 'drum_washer', category: '세탁기·건조기', catType: 'washer', name: '드럼 세탁기', desc: '9~25kg 도어 패킹·세탁조 분해', unitLabel: 'kg', defaultSpec: 18, basePrice: 95000 },
];

const createDefaultApplianceRoom = (id) => ({
  id,
  amPm: 'AM',
  hour: '00',
  minute: '00',
  roomNoLabel: '',
  roomPw: '',
  appliances: APPLIANCE_TEMPLATES.map((t) => ({ ...t, count: 0, specs: [] })),
  price: 0,
  notes: '',
});

export default function WebClntReq010100Modal({ isOpen = true, onClose, userInfo, onSuccess }) {
  const [activeTab, setActiveTab] = useState('MOVE_IN'); // REGULAR | MOVE_IN | APPLIANCE
  const [cleanSubCd, setCleanSubCd] = useState('GENERAL_MOVE_IN'); // GENERAL_MOVE_IN | SHORT_STAY
  const [bldgNo, setBldgNo] = useState('');
  const [buildings, setBuildings] = useState([]);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [roadAddress, setRoadAddress] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [cleanDate, setCleanDate] = useState('');
  const [amPm, setAmPm] = useState('AM');
  const [timeHour, setTimeHour] = useState('09');
  const [timeMinute, setTimeMinute] = useState('00');
  const [spaceType, setSpaceType] = useState('apartment');
  const [areaPyeong, setAreaPyeong] = useState(32);
  const [roomCnt, setRoomCnt] = useState(3);
  const [bathCnt, setBathCnt] = useState(2);

  // 단기임대 숙소 전용
  const [entrancePw, setEntrancePw] = useState('');
  const [storageLocDesc, setStorageLocDesc] = useState('');
  const [storagePw, setStoragePw] = useState('');
  const [stayRooms, setStayRooms] = useState([{ id: 1, roomNoLabel: '', bedroomCnt: 1, bathroomCnt: 1, roomPw: '', roomNote: '' }]);

  // 계절가전 전용
  const [applianceRooms, setApplianceRooms] = useState([createDefaultApplianceRoom(1)]);

  // 금액 및 요청사항
  const [priceStr, setPriceStr] = useState('350,000');
  const [requestNotes, setRequestNotes] = useState('');
  const [hostAgree, setHostAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const maxDateObj = new Date();
  maxDateObj.setMonth(maxDateObj.getMonth() + 6);
  const maxDateStr = maxDateObj.toISOString().slice(0, 10);

  useEffect(() => {
    if (!isOpen) return;
    const uNo = userInfo?.USER_NO || userInfo?.userNo || 'C20261100001';
    Promise.all([
      fetch(`/api/clnt/myp/010101?userNo=${encodeURIComponent(uNo)}`).then((r) => r.json()).catch(() => null),
      fetch(`/api/clnt/myp/010102?userNo=${encodeURIComponent(uNo)}`).then((r) => r.json()).catch(() => null),
    ]).then(([mypRes, bldgRes]) => {
      const u = mypRes?.data;
      if (!u || !u.userName || !u.userPhone || !u.userEmail) {
        window.__openCommonMsgModal?.('MSG_INF_MYP_00003', 'INF', '회원님의 기본 정보를 등록하세요!');
        return;
      }
      const bList = Array.isArray(bldgRes?.data) ? bldgRes.data : [];
      setBuildings(bList);
      if (bList.length === 0) {
        window.__openCommonMsgModal?.('MSG_INF_MYP_00004', 'ERR', '청소 대상 건물을 등록하세요!');
      } else {
        const mainB = bList.find((b) => b.MAIN_ADDR_YN === 'Y') || bList[0];
        setBldgNo(mainB.BLDG_NO || '');
        setRoadAddress(mainB.ROAD_ADDR || '');
        setDetailAddress(mainB.DETAIL_ADDR || '');
      }
    });
  }, [isOpen, userInfo]);

  useEffect(() => {
    if (activeTab === 'MOVE_IN' && cleanSubCd === 'SHORT_STAY') {
      const totalBedrooms = stayRooms.reduce((s, r) => s + Number(r.bedroomCnt || 0), 0);
      const totalBathrooms = stayRooms.reduce((s, r) => s + Number(r.bathroomCnt || 0), 0);
      const calc = stayRooms.length * 55000 + totalBedrooms * 15000 + totalBathrooms * 20000;
      setPriceStr(calc.toLocaleString('ko-KR'));
    }
  }, [activeTab, cleanSubCd, stayRooms]);

  if (!isOpen) return null;

  const isShortStay = activeTab === 'MOVE_IN' && cleanSubCd === 'SHORT_STAY';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roadAddress.trim()) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '시공 현장 주소를 입력해 주세요.');
      return;
    }
    if (!hostAgree) {
      window.__openCommonMsgModal?.('MSG_WRN_REQ_00002', 'WRN', '매칭 중개 한계 및 현장 검수·당사자 직접 정산 책임 안내에 동의해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const userNo = userInfo?.USER_NO || userInfo?.userNo || 'C20261100001';
      const totalAppliancePrice = applianceRooms.reduce((s, r) => s + (r.price || 0), 0);
      const proposedPrice =
        activeTab === 'APPLIANCE'
          ? totalAppliancePrice
          : Number(String(priceStr || '0').replace(/[^0-9]/g, '')) || 0;

      const res = await fetch('/api/clnt/req/010100', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userNo,
          bldgNo,
          cleanLargeCd: activeTab,
          cleanSubCd: activeTab === 'MOVE_IN' ? cleanSubCd : null,
          roadAddress: roadAddress.trim(),
          detailAddress: detailAddress.trim(),
          hopeCleanDate: cleanDate,
          hopeCleanTime: `${amPm} ${timeHour}:${timeMinute}`,
          spaceType,
          areaPyeong: Number(areaPyeong) || 0,
          roomCnt: Number(roomCnt) || 0,
          bathCnt: Number(bathCnt) || 0,
          entrancePw,
          storageLocDesc,
          storagePw,
          stayRooms: isShortStay ? stayRooms : [],
          applianceRooms: activeTab === 'APPLIANCE' ? applianceRooms : [],
          proposedPrice,
          requestNotes: requestNotes.trim(),
          hostAgreeYn: hostAgree ? 'Y' : 'N',
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        window.__openCommonMsgModal?.('MSG_SUC_REQ_00001', 'SUC', json?.message || '청소 요청(발주)이 정상 등록되었습니다.');
        onSuccess?.(json);
        onClose?.();
      } else {
        window.__openCommonMsgModal?.(json?.msgCd || 'MSG_ERR_COM_00002', 'ERR', json?.message || '발주 등록에 실패했습니다.');
      }
    } catch {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '서버 통신 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title-req-010100"
        className="w-full max-w-3xl bg-white rounded-xl border-2 border-[#003d9b] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* 1. Top Header */}
        <header className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white shrink-0">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                WEB-CLNT-REQ-010100
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#86f2e4]/60 text-[#006a61] text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[14px]">verified_user</span>
                쓸고닦고 공식 발주
              </span>
            </div>
            <h1 id="modal-title-req-010100" className="text-lg font-bold text-slate-900">
              청소 서비스 신청 및 발주서 작성
            </h1>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={() => onClose?.()}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </header>

        {/* 2. Fixed 3-Tab Segmented Control */}
        <section className="px-6 py-3 border-b border-slate-200 bg-white shrink-0">
          <div className="bg-slate-100 rounded-xl p-1 grid grid-cols-3 gap-1">
            {[
              { key: 'REGULAR', label: '정기청소' },
              { key: 'MOVE_IN', label: '입주/단기임대 청소' },
              { key: 'APPLIANCE', label: '계절 가전 청소' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`py-2.5 px-3 rounded-lg text-[13px] border-2 transition-all cursor-pointer ${
                  activeTab === t.key
                    ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                    : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200 hover:border-slate-200 font-semibold'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 bg-slate-50/50">
          <form id="cleaning-order-form-010100" onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: 기본 시공 현장 정보 */}
            <section className="bg-white rounded-xl border-2 border-[#003d9b] p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#dae2ff] text-[#003d9b] text-xs font-bold flex items-center justify-center">1</span>
                  <h2 className="text-base font-bold text-slate-900">기본 시공 현장 정보</h2>
                </div>
                <span className="text-xs text-slate-500">필수 입력 항목</span>
              </div>

              {activeTab === 'MOVE_IN' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { val: 'GENERAL_MOVE_IN', title: '일반 입주·이사 청소', desc: '주거 및 상업 공간 전체 정밀 클리닝' },
                    { val: 'SHORT_STAY', title: '단기임대 숙소 청소', desc: '아고다·에어비앤비 등 퇴실 정비' },
                  ].map((sub) => (
                    <button
                      key={sub.val}
                      type="button"
                      onClick={() => setCleanSubCd(sub.val)}
                      className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                        cleanSubCd === sub.val
                          ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                          : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <div className="text-[13px] font-bold">{sub.title}</div>
                      <div className={`text-xs mt-0.5 ${cleanSubCd === sub.val ? 'text-white/90' : 'text-slate-500'}`}>{sub.desc}</div>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[13px] font-semibold text-slate-900">시공 현장 주소</label>
                  <button
                    type="button"
                    onClick={() => setShowBuildingPicker((v) => !v)}
                    className="px-3 py-1.5 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer"
                  >
                    집 (건물) 조회
                  </button>
                </div>
                {showBuildingPicker && (
                  <div className="p-3 rounded-xl bg-slate-50 border-2 border-[#003d9b] space-y-2">
                    <div className="text-xs font-bold text-slate-700">등록된 청소 대상 건물 선택</div>
                    {buildings.length === 0 ? (
                      <div className="text-xs text-slate-500">등록된 건물이 없습니다.</div>
                    ) : (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {buildings.map((b) => (
                          <button
                            key={b.BLDG_NO}
                            type="button"
                            onClick={() => {
                              setBldgNo(b.BLDG_NO);
                              setRoadAddress(b.ROAD_ADDR || '');
                              setDetailAddress(b.DETAIL_ADDR || '');
                              setShowBuildingPicker(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#003d9b] text-xs cursor-pointer"
                          >
                            <span className="font-bold text-[#003d9b]">{b.MAIN_ADDR_YN === 'Y' ? '[주 주소] ' : ''}</span>
                            {b.ROAD_ADDR} {b.DETAIL_ADDR}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <input
                  type="text"
                  value={roadAddress}
                  onChange={(e) => setRoadAddress(e.target.value)}
                  placeholder="도로명 주소를 입력하세요"
                  className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none"
                />
                <input
                  type="text"
                  value={detailAddress}
                  onChange={(e) => setDetailAddress(e.target.value)}
                  placeholder="상세 주소 입력 (동, 호수, 층수 등)"
                  className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-4 space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-900">희망 청소일</label>
                  <input
                    type="date"
                    min={todayStr}
                    max={maxDateStr}
                    value={cleanDate}
                    onChange={(e) => setCleanDate(e.target.value)}
                    className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-8 space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-900">희망 작업 시간대</label>
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-5 grid grid-cols-2 gap-1 p-1 rounded-lg border border-slate-300 bg-slate-100">
                      {['AM', 'PM'].map((ap) => (
                        <button
                          key={ap}
                          type="button"
                          onClick={() => setAmPm(ap)}
                          className={`py-2 rounded-md text-xs border-2 cursor-pointer ${
                            amPm === ap
                              ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                              : 'bg-slate-100 border-slate-100 text-slate-700'
                          }`}
                        >
                          {ap === 'AM' ? '오전' : '오후'}
                        </button>
                      ))}
                    </div>
                    <select
                      value={timeHour}
                      onChange={(e) => setTimeHour(e.target.value)}
                      className="col-span-3 h-11 rounded-lg border-2 border-[#003d9b] bg-white px-2 text-sm font-semibold text-slate-900"
                    >
                      {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((h) => (
                        <option key={h} value={h}>{h}시</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setTimeMinute((m) => (m === '00' ? '30' : '00'))}
                      className="col-span-4 h-11 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer"
                    >
                      {timeMinute}분 (전환)
                    </button>
                  </div>
                </div>
              </div>

              {!isShortStay && activeTab !== 'APPLIANCE' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-slate-900">공간 유형</label>
                    <select
                      value={spaceType}
                      onChange={(e) => setSpaceType(e.target.value)}
                      className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-slate-900"
                    >
                      <option value="apartment">아파트 / 주상복합</option>
                      <option value="officetel">오피스텔 / 원룸</option>
                      <option value="villa">빌라 / 단독주택</option>
                      <option value="office">상업공간 / 오피스</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-slate-900">공급 평형 (평)</label>
                    <input
                      type="number"
                      min={1}
                      value={areaPyeong}
                      onChange={(e) => setAreaPyeong(Number(e.target.value))}
                      className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-right text-slate-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-slate-900">방 / 화장실 수</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={roomCnt}
                        onChange={(e) => setRoomCnt(Number(e.target.value))}
                        className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-right text-slate-900"
                      />
                      <input
                        type="number"
                        min={0}
                        value={bathCnt}
                        onChange={(e) => setBathCnt(Number(e.target.value))}
                        className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-right text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              )}

              {isShortStay && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800">1. 공통 출입 및 어메니티 보관 창고 정보</h3>
                    <span className="text-[11px] font-semibold text-slate-600">AES-256 암호화</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <input
                      type="password"
                      value={entrancePw}
                      onChange={(e) => setEntrancePw(e.target.value)}
                      placeholder="공동현관 비밀번호"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                    <input
                      type="text"
                      value={storageLocDesc}
                      onChange={(e) => setStorageLocDesc(e.target.value)}
                      placeholder="어메니티 보관 창고 위치"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                    <input
                      type="password"
                      value={storagePw}
                      onChange={(e) => setStoragePw(e.target.value)}
                      placeholder="창고 비밀번호"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Section 2: 고객 희망 확정 용역 대금 및 상세 요청사항 */}
            <section className="bg-white rounded-xl border-2 border-[#003d9b] p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#dae2ff] text-[#003d9b] text-xs font-bold flex items-center justify-center">2</span>
                  <h2 className="text-base font-bold text-slate-900">고객 희망 확정 용역 대금 및 상세 요청사항</h2>
                </div>
                <span className="text-xs font-semibold text-[#006a61]">직접 지정가</span>
              </div>

              {isShortStay && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">청소 요청 객실 목록 ({stayRooms.length}실)</span>
                    <button
                      type="button"
                      onClick={() => setStayRooms((prev) => [...prev, { id: Date.now(), roomNoLabel: '', bedroomCnt: 1, bathroomCnt: 1, roomPw: '', roomNote: '' }])}
                      className="px-3 py-1.5 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer"
                    >
                      + 객실 추가
                    </button>
                  </div>
                  {stayRooms.map((r, idx) => (
                    <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                      <input
                        type="text"
                        value={r.roomNoLabel}
                        onChange={(e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, roomNoLabel: e.target.value } : x)))}
                        placeholder="객실 호수/명칭 *"
                        className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                      />
                      <input
                        type="number"
                        min={0}
                        value={r.bedroomCnt}
                        onChange={(e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, bedroomCnt: Number(e.target.value) } : x)))}
                        placeholder="방 수"
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-right"
                      />
                      <input
                        type="number"
                        min={1}
                        value={r.bathroomCnt}
                        onChange={(e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, bathroomCnt: Number(e.target.value) } : x)))}
                        placeholder="화장실 수"
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-right"
                      />
                      <input
                        type="password"
                        value={r.roomPw}
                        onChange={(e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, roomPw: e.target.value } : x)))}
                        placeholder="객실 비밀번호"
                        className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                      />
                      <button
                        type="button"
                        disabled={stayRooms.length <= 1}
                        onClick={() => setStayRooms((prev) => prev.filter((_, i) => i !== idx))}
                        className="sm:col-span-1 rounded-lg bg-rose-50 border-2 border-rose-50 text-rose-600 font-bold disabled:opacity-40 cursor-pointer"
                      >
                        삭제
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-[13px] font-semibold text-slate-900">고객 직접 지정가 입력 (원)</label>
                <input
                  type="text"
                  value={priceStr}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setPriceStr(raw ? Number(raw).toLocaleString('ko-KR') : '');
                  }}
                  className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-4 py-3 text-lg font-bold text-right text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-slate-900">상세 요청사항</label>
                <textarea
                  rows={3}
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="특이사항(예: 곰팡이 제거, 베란다 창틀 집중 케어, 주차 가능 여부, 출입 비밀번호 안내 등)을 자세히 적어주세요."
                  className="w-full rounded-lg border-2 border-[#003d9b] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none"
                />
              </div>
            </section>

            {/* 필수 동의 */}
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
              <input
                id="host-agree-010100"
                type="checkbox"
                checked={hostAgree}
                onChange={(e) => setHostAgree(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-amber-400 text-[#003d9b] cursor-pointer"
              />
              <label htmlFor="host-agree-010100" className="text-xs leading-relaxed text-amber-950 font-medium cursor-pointer">
                [필수] 쓸고딱고는 이용자와 시공사 간의 청소 요청 매칭까지만 관여하며, 실제 청소의 실행·완료 검수 및 용역 대금 직접 정산은 이용자와 시공사의 직접 계약과 책임 하에 진행됨을 확인하고 동의합니다.
              </label>
            </div>
          </form>
        </div>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="px-5 py-2.5 rounded-lg bg-slate-100 border-2 border-slate-100 text-slate-700 hover:bg-slate-200 text-[13px] font-bold cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={submitting}
            form="cleaning-order-form-010100"
            className="px-6 py-2.5 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white hover:bg-[#0052cc] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{submitting ? '등록 중...' : '입력한 요금으로 청소 발주하기'}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
