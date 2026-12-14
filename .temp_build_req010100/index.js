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
        if (!isOpen)
            return;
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
            }
            else {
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
    if (!isOpen)
        return null;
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
            const proposedPrice = activeTab === 'APPLIANCE'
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
            }
            else {
                window.__openCommonMsgModal?.(json?.msgCd || 'MSG_ERR_COM_00002', 'ERR', json?.message || '발주 등록에 실패했습니다.');
            }
        }
        catch {
            window.__openCommonMsgModal?.('MSG_ERR_COM_00002', 'ERR', '서버 통신 중 오류가 발생했습니다.');
        }
        finally {
            setSubmitting(false);
        }
    };
    return (React.createElement("div", { className: "fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4" },
        React.createElement("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "modal-title-req-010100", className: "w-full max-w-3xl bg-white rounded-xl border-2 border-[#003d9b] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden" },
            React.createElement("header", { className: "px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white shrink-0" },
                React.createElement("div", { className: "flex flex-col gap-1" },
                    React.createElement("div", { className: "flex items-center gap-2" },
                        React.createElement("span", { className: "font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200" }, "WEB-CLNT-REQ-010100"),
                        React.createElement("span", { className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#86f2e4]/60 text-[#006a61] text-[11px] font-semibold" },
                            React.createElement("span", { className: "material-symbols-outlined text-[14px]" }, "verified_user"),
                            "\uC4F8\uACE0\uB2E6\uACE0 \uACF5\uC2DD \uBC1C\uC8FC")),
                    React.createElement("h1", { id: "modal-title-req-010100", className: "text-lg font-bold text-slate-900" }, "\uCCAD\uC18C \uC11C\uBE44\uC2A4 \uC2E0\uCCAD \uBC0F \uBC1C\uC8FC\uC11C \uC791\uC131")),
                React.createElement("button", { type: "button", "aria-label": "\uB2EB\uAE30", onClick: () => onClose?.(), className: "p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer" },
                    React.createElement("span", { className: "material-symbols-outlined text-[22px]" }, "close"))),
            React.createElement("section", { className: "px-6 py-3 border-b border-slate-200 bg-white shrink-0" },
                React.createElement("div", { className: "bg-slate-100 rounded-xl p-1 grid grid-cols-3 gap-1" }, [
                    { key: 'REGULAR', label: '정기청소' },
                    { key: 'MOVE_IN', label: '입주/단기임대 청소' },
                    { key: 'APPLIANCE', label: '계절 가전 청소' },
                ].map((t) => (React.createElement("button", { key: t.key, type: "button", onClick: () => setActiveTab(t.key), className: `py-2.5 px-3 rounded-lg text-[13px] border-2 transition-all cursor-pointer ${activeTab === t.key
                        ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                        : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200 hover:border-slate-200 font-semibold'}` }, t.label))))),
            React.createElement("div", { className: "flex-1 overflow-y-auto px-6 py-5 space-y-6 bg-slate-50/50" },
                React.createElement("form", { id: "cleaning-order-form-010100", onSubmit: handleSubmit, className: "space-y-6" },
                    React.createElement("section", { className: "bg-white rounded-xl border-2 border-[#003d9b] p-5 space-y-4" },
                        React.createElement("div", { className: "flex items-center justify-between pb-3 border-b border-slate-100" },
                            React.createElement("div", { className: "flex items-center gap-2" },
                                React.createElement("span", { className: "w-6 h-6 rounded-full bg-[#dae2ff] text-[#003d9b] text-xs font-bold flex items-center justify-center" }, "1"),
                                React.createElement("h2", { className: "text-base font-bold text-slate-900" }, "\uAE30\uBCF8 \uC2DC\uACF5 \uD604\uC7A5 \uC815\uBCF4")),
                            React.createElement("span", { className: "text-xs text-slate-500" }, "\uD544\uC218 \uC785\uB825 \uD56D\uBAA9")),
                        activeTab === 'MOVE_IN' && (React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5" }, [
                            { val: 'GENERAL_MOVE_IN', title: '일반 입주·이사 청소', desc: '주거 및 상업 공간 전체 정밀 클리닝' },
                            { val: 'SHORT_STAY', title: '단기임대 숙소 청소', desc: '아고다·에어비앤비 등 퇴실 정비' },
                        ].map((sub) => (React.createElement("button", { key: sub.val, type: "button", onClick: () => setCleanSubCd(sub.val), className: `text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${cleanSubCd === sub.val
                                ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                                : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200'}` },
                            React.createElement("div", { className: "text-[13px] font-bold" }, sub.title),
                            React.createElement("div", { className: `text-xs mt-0.5 ${cleanSubCd === sub.val ? 'text-white/90' : 'text-slate-500'}` }, sub.desc)))))),
                        React.createElement("div", { className: "space-y-2" },
                            React.createElement("div", { className: "flex items-center justify-between" },
                                React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uC2DC\uACF5 \uD604\uC7A5 \uC8FC\uC18C"),
                                React.createElement("button", { type: "button", onClick: () => setShowBuildingPicker((v) => !v), className: "px-3 py-1.5 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer" }, "\uC9D1 (\uAC74\uBB3C) \uC870\uD68C")),
                            showBuildingPicker && (React.createElement("div", { className: "p-3 rounded-xl bg-slate-50 border-2 border-[#003d9b] space-y-2" },
                                React.createElement("div", { className: "text-xs font-bold text-slate-700" }, "\uB4F1\uB85D\uB41C \uCCAD\uC18C \uB300\uC0C1 \uAC74\uBB3C \uC120\uD0DD"),
                                buildings.length === 0 ? (React.createElement("div", { className: "text-xs text-slate-500" }, "\uB4F1\uB85D\uB41C \uAC74\uBB3C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.")) : (React.createElement("div", { className: "space-y-1.5 max-h-40 overflow-y-auto" }, buildings.map((b) => (React.createElement("button", { key: b.BLDG_NO, type: "button", onClick: () => {
                                        setBldgNo(b.BLDG_NO);
                                        setRoadAddress(b.ROAD_ADDR || '');
                                        setDetailAddress(b.DETAIL_ADDR || '');
                                        setShowBuildingPicker(false);
                                    }, className: "w-full text-left px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#003d9b] text-xs cursor-pointer" },
                                    React.createElement("span", { className: "font-bold text-[#003d9b]" }, b.MAIN_ADDR_YN === 'Y' ? '[주 주소] ' : ''),
                                    b.ROAD_ADDR,
                                    " ",
                                    b.DETAIL_ADDR))))))),
                            React.createElement("input", { type: "text", value: roadAddress, onChange: (e) => setRoadAddress(e.target.value), placeholder: "\uB3C4\uB85C\uBA85 \uC8FC\uC18C\uB97C \uC785\uB825\uD558\uC138\uC694", className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none" }),
                            React.createElement("input", { type: "text", value: detailAddress, onChange: (e) => setDetailAddress(e.target.value), placeholder: "\uC0C1\uC138 \uC8FC\uC18C \uC785\uB825 (\uB3D9, \uD638\uC218, \uCE35\uC218 \uB4F1)", className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none" })),
                        React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-12 gap-4 items-start" },
                            React.createElement("div", { className: "md:col-span-4 space-y-1.5" },
                                React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uD76C\uB9DD \uCCAD\uC18C\uC77C"),
                                React.createElement("input", { type: "date", min: todayStr, max: maxDateStr, value: cleanDate, onChange: (e) => setCleanDate(e.target.value), className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none" })),
                            React.createElement("div", { className: "md:col-span-8 space-y-1.5" },
                                React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uD76C\uB9DD \uC791\uC5C5 \uC2DC\uAC04\uB300"),
                                React.createElement("div", { className: "grid grid-cols-12 gap-2 items-center" },
                                    React.createElement("div", { className: "col-span-5 grid grid-cols-2 gap-1 p-1 rounded-lg border border-slate-300 bg-slate-100" }, ['AM', 'PM'].map((ap) => (React.createElement("button", { key: ap, type: "button", onClick: () => setAmPm(ap), className: `py-2 rounded-md text-xs border-2 cursor-pointer ${amPm === ap
                                            ? 'bg-[#003d9b] border-[#003d9b] text-white font-bold'
                                            : 'bg-slate-100 border-slate-100 text-slate-700'}` }, ap === 'AM' ? '오전' : '오후')))),
                                    React.createElement("select", { value: timeHour, onChange: (e) => setTimeHour(e.target.value), className: "col-span-3 h-11 rounded-lg border-2 border-[#003d9b] bg-white px-2 text-sm font-semibold text-slate-900" }, Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((h) => (React.createElement("option", { key: h, value: h },
                                        h,
                                        "\uC2DC")))),
                                    React.createElement("button", { type: "button", onClick: () => setTimeMinute((m) => (m === '00' ? '30' : '00')), className: "col-span-4 h-11 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer" },
                                        timeMinute,
                                        "\uBD84 (\uC804\uD658)")))),
                        !isShortStay && activeTab !== 'APPLIANCE' && (React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
                            React.createElement("div", { className: "space-y-1.5" },
                                React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uACF5\uAC04 \uC720\uD615"),
                                React.createElement("select", { value: spaceType, onChange: (e) => setSpaceType(e.target.value), className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-slate-900" },
                                    React.createElement("option", { value: "apartment" }, "\uC544\uD30C\uD2B8 / \uC8FC\uC0C1\uBCF5\uD569"),
                                    React.createElement("option", { value: "officetel" }, "\uC624\uD53C\uC2A4\uD154 / \uC6D0\uB8F8"),
                                    React.createElement("option", { value: "villa" }, "\uBE4C\uB77C / \uB2E8\uB3C5\uC8FC\uD0DD"),
                                    React.createElement("option", { value: "office" }, "\uC0C1\uC5C5\uACF5\uAC04 / \uC624\uD53C\uC2A4"))),
                            React.createElement("div", { className: "space-y-1.5" },
                                React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uACF5\uAE09 \uD3C9\uD615 (\uD3C9)"),
                                React.createElement("input", { type: "number", min: 1, value: areaPyeong, onChange: (e) => setAreaPyeong(Number(e.target.value)), className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-right text-slate-900" })),
                            React.createElement("div", { className: "space-y-1.5" },
                                React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uBC29 / \uD654\uC7A5\uC2E4 \uC218"),
                                React.createElement("div", { className: "grid grid-cols-2 gap-2" },
                                    React.createElement("input", { type: "number", min: 0, value: roomCnt, onChange: (e) => setRoomCnt(Number(e.target.value)), className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-right text-slate-900" }),
                                    React.createElement("input", { type: "number", min: 0, value: bathCnt, onChange: (e) => setBathCnt(Number(e.target.value)), className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3 py-2.5 text-sm text-right text-slate-900" }))))),
                        isShortStay && (React.createElement("div", { className: "p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3" },
                            React.createElement("div", { className: "flex items-center justify-between" },
                                React.createElement("h3", { className: "text-sm font-bold text-slate-800" }, "1. \uACF5\uD1B5 \uCD9C\uC785 \uBC0F \uC5B4\uBA54\uB2C8\uD2F0 \uBCF4\uAD00 \uCC3D\uACE0 \uC815\uBCF4"),
                                React.createElement("span", { className: "text-[11px] font-semibold text-slate-600" }, "AES-256 \uC554\uD638\uD654")),
                            React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3 text-xs" },
                                React.createElement("input", { type: "password", value: entrancePw, onChange: (e) => setEntrancePw(e.target.value), placeholder: "\uACF5\uB3D9\uD604\uAD00 \uBE44\uBC00\uBC88\uD638", className: "rounded-lg border border-slate-300 bg-white px-3 py-2" }),
                                React.createElement("input", { type: "text", value: storageLocDesc, onChange: (e) => setStorageLocDesc(e.target.value), placeholder: "\uC5B4\uBA54\uB2C8\uD2F0 \uBCF4\uAD00 \uCC3D\uACE0 \uC704\uCE58", className: "rounded-lg border border-slate-300 bg-white px-3 py-2" }),
                                React.createElement("input", { type: "password", value: storagePw, onChange: (e) => setStoragePw(e.target.value), placeholder: "\uCC3D\uACE0 \uBE44\uBC00\uBC88\uD638", className: "rounded-lg border border-slate-300 bg-white px-3 py-2" }))))),
                    React.createElement("section", { className: "bg-white rounded-xl border-2 border-[#003d9b] p-5 space-y-4" },
                        React.createElement("div", { className: "flex items-center justify-between pb-3 border-b border-slate-100" },
                            React.createElement("div", { className: "flex items-center gap-2" },
                                React.createElement("span", { className: "w-6 h-6 rounded-full bg-[#dae2ff] text-[#003d9b] text-xs font-bold flex items-center justify-center" }, "2"),
                                React.createElement("h2", { className: "text-base font-bold text-slate-900" }, "\uACE0\uAC1D \uD76C\uB9DD \uD655\uC815 \uC6A9\uC5ED \uB300\uAE08 \uBC0F \uC0C1\uC138 \uC694\uCCAD\uC0AC\uD56D")),
                            React.createElement("span", { className: "text-xs font-semibold text-[#006a61]" }, "\uC9C1\uC811 \uC9C0\uC815\uAC00")),
                        isShortStay && (React.createElement("div", { className: "space-y-3" },
                            React.createElement("div", { className: "flex items-center justify-between" },
                                React.createElement("span", { className: "text-sm font-bold text-slate-800" },
                                    "\uCCAD\uC18C \uC694\uCCAD \uAC1D\uC2E4 \uBAA9\uB85D (",
                                    stayRooms.length,
                                    "\uC2E4)"),
                                React.createElement("button", { type: "button", onClick: () => setStayRooms((prev) => [...prev, { id: Date.now(), roomNoLabel: '', bedroomCnt: 1, bathroomCnt: 1, roomPw: '', roomNote: '' }]), className: "px-3 py-1.5 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer" }, "+ \uAC1D\uC2E4 \uCD94\uAC00")),
                            stayRooms.map((r, idx) => (React.createElement("div", { key: r.id, className: "p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs" },
                                React.createElement("input", { type: "text", value: r.roomNoLabel, onChange: (e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, roomNoLabel: e.target.value } : x))), placeholder: "\uAC1D\uC2E4 \uD638\uC218/\uBA85\uCE6D *", className: "sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-2" }),
                                React.createElement("input", { type: "number", min: 0, value: r.bedroomCnt, onChange: (e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, bedroomCnt: Number(e.target.value) } : x))), placeholder: "\uBC29 \uC218", className: "sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-right" }),
                                React.createElement("input", { type: "number", min: 1, value: r.bathroomCnt, onChange: (e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, bathroomCnt: Number(e.target.value) } : x))), placeholder: "\uD654\uC7A5\uC2E4 \uC218", className: "sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-right" }),
                                React.createElement("input", { type: "password", value: r.roomPw, onChange: (e) => setStayRooms((prev) => prev.map((x, i) => (i === idx ? { ...x, roomPw: e.target.value } : x))), placeholder: "\uAC1D\uC2E4 \uBE44\uBC00\uBC88\uD638", className: "sm:col-span-3 rounded-lg border border-slate-300 bg-white px-2.5 py-2" }),
                                React.createElement("button", { type: "button", disabled: stayRooms.length <= 1, onClick: () => setStayRooms((prev) => prev.filter((_, i) => i !== idx)), className: "sm:col-span-1 rounded-lg bg-rose-50 border-2 border-rose-50 text-rose-600 font-bold disabled:opacity-40 cursor-pointer" }, "\uC0AD\uC81C")))))),
                        React.createElement("div", { className: "space-y-2" },
                            React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uACE0\uAC1D \uC9C1\uC811 \uC9C0\uC815\uAC00 \uC785\uB825 (\uC6D0)"),
                            React.createElement("input", { type: "text", value: priceStr, onChange: (e) => {
                                    const raw = e.target.value.replace(/[^0-9]/g, '');
                                    setPriceStr(raw ? Number(raw).toLocaleString('ko-KR') : '');
                                }, className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-4 py-3 text-lg font-bold text-right text-slate-900" })),
                        React.createElement("div", { className: "space-y-1.5" },
                            React.createElement("label", { className: "block text-[13px] font-semibold text-slate-900" }, "\uC0C1\uC138 \uC694\uCCAD\uC0AC\uD56D"),
                            React.createElement("textarea", { rows: 3, value: requestNotes, onChange: (e) => setRequestNotes(e.target.value), placeholder: "\uD2B9\uC774\uC0AC\uD56D(\uC608: \uACF0\uD321\uC774 \uC81C\uAC70, \uBCA0\uB780\uB2E4 \uCC3D\uD2C0 \uC9D1\uC911 \uCF00\uC5B4, \uC8FC\uCC28 \uAC00\uB2A5 \uC5EC\uBD80, \uCD9C\uC785 \uBE44\uBC00\uBC88\uD638 \uC548\uB0B4 \uB4F1)\uC744 \uC790\uC138\uD788 \uC801\uC5B4\uC8FC\uC138\uC694.", className: "w-full rounded-lg border-2 border-[#003d9b] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none" }))),
                    React.createElement("div", { className: "p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5" },
                        React.createElement("input", { id: "host-agree-010100", type: "checkbox", checked: hostAgree, onChange: (e) => setHostAgree(e.target.checked), className: "mt-0.5 w-4 h-4 rounded border-amber-400 text-[#003d9b] cursor-pointer" }),
                        React.createElement("label", { htmlFor: "host-agree-010100", className: "text-xs leading-relaxed text-amber-950 font-medium cursor-pointer" }, "[\uD544\uC218] \uC4F8\uACE0\uB531\uACE0\uB294 \uC774\uC6A9\uC790\uC640 \uC2DC\uACF5\uC0AC \uAC04\uC758 \uCCAD\uC18C \uC694\uCCAD \uB9E4\uCE6D\uAE4C\uC9C0\uB9CC \uAD00\uC5EC\uD558\uBA70, \uC2E4\uC81C \uCCAD\uC18C\uC758 \uC2E4\uD589\u00B7\uC644\uB8CC \uAC80\uC218 \uBC0F \uC6A9\uC5ED \uB300\uAE08 \uC9C1\uC811 \uC815\uC0B0\uC740 \uC774\uC6A9\uC790\uC640 \uC2DC\uACF5\uC0AC\uC758 \uC9C1\uC811 \uACC4\uC57D\uACFC \uCC45\uC784 \uD558\uC5D0 \uC9C4\uD589\uB428\uC744 \uD655\uC778\uD558\uACE0 \uB3D9\uC758\uD569\uB2C8\uB2E4.")))),
            React.createElement("footer", { className: "px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0" },
                React.createElement("button", { type: "button", onClick: () => onClose?.(), className: "px-5 py-2.5 rounded-lg bg-slate-100 border-2 border-slate-100 text-slate-700 hover:bg-slate-200 text-[13px] font-bold cursor-pointer" }, "\uCDE8\uC18C"),
                React.createElement("button", { type: "submit", disabled: submitting, form: "cleaning-order-form-010100", className: "px-6 py-2.5 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white hover:bg-[#0052cc] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer" },
                    React.createElement("span", null, submitting ? '등록 중...' : '입력한 요금으로 청소 발주하기'),
                    React.createElement("span", { className: "material-symbols-outlined text-[18px]" }, "arrow_forward"))))));
}
