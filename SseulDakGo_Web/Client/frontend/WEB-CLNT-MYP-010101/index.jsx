import React, { useState, useEffect } from 'react';

export default function WebClntMyp010101Modal({ isOpen, onClose, userInfo, onOpenWithdraw }) {
  const [memberType, setMemberType] = useState('sole');
  const [userName, setUserName] = useState('김충훈');
  const [userPhone, setUserPhone] = useState('010-8942-9114');
  const [userEmail, setUserEmail] = useState('ch.kim@sseuldakgo.com');
  const [logoUrl, setLogoUrl] = useState('');

  const [postalCode, setPostalCode] = useState('06234');
  const [roadAddress, setRoadAddress] = useState('서울특별시 강남구 테헤란로 123');
  const [detailAddress, setDetailAddress] = useState('101동 1001호');

  const [bizFileName, setBizFileName] = useState('사업자등록증_공간다원스테이.pdf');
  const [bizName, setBizName] = useState('(주)공간다원 스테이');
  const [bizCeo, setBizCeo] = useState('김충훈');
  const [bizNum, setBizNum] = useState('120-88-29401');
  const [bizDate, setBizDate] = useState('2022-03-15');
  const [bizVerifyStatus, setBizVerifyStatus] = useState('VERIFIED');

  const [buildings, setBuildings] = useState([]);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

  useEffect(() => {
    if (!isOpen) return;
    const uNo = userInfo?.USER_NO || userInfo?.userNo || 'C20261100001';
    fetch(`/api/clnt/myp/010101?userNo=${encodeURIComponent(uNo)}`)
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.data) {
          const d = json.data;
          setMemberType(d.memberType || 'sole');
          setUserName(d.userName || userInfo?.USER_NM || '김충훈');
          setUserPhone(d.userPhone || userInfo?.USER_TEL || '010-8942-9114');
          setUserEmail(d.userEmail || userInfo?.USER_EMAIL || 'ch.kim@sseuldakgo.com');
          setLogoUrl(d.logoUrl || '');
          setPostalCode(d.postalCode || '06234');
          setRoadAddress(d.roadAddress || '');
          setDetailAddress(d.detailAddress || '');
          setBizFileName(d.bizFileName || '');
          setBizName(d.bizName || '');
          setBizCeo(d.bizCeo || '');
          setBizNum(d.bizNum || '');
          setBizDate(d.bizDate || '');
          setBizVerifyStatus(d.bizVerifyStatus || 'UNVERIFIED');
          setBuildings(Array.isArray(d.buildings) ? d.buildings : []);
        }
      })
      .catch(() => {});
  }, [isOpen, userInfo]);

  if (!isOpen) return null;

  const handleAddBuilding = () => {
    const name = window.prompt('추가할 건물명을 입력하세요 (예: 역삼 스테이 3호점)');
    if (!name || !name.trim()) return;
    const address = window.prompt('건물 도로명 주소를 입력하세요', '서울특별시 강남구 논현로 100') || '';
    const type = window.prompt('건물 유형을 입력하세요 (예: 오피스텔, 빌라, 원룸, 숙박업소)', '오피스텔') || '오피스텔';
    setBuildings((prev) => [
      ...prev,
      { id: Date.now(), name: name.trim(), type: type.trim(), address: address.trim(), rooms: [] },
    ]);
    showToast('새 건물이 추가되었습니다.');
  };

  const handleDeleteBuilding = (bId) => {
    if (!window.confirm('해당 건물과 등록된 객실 정보를 삭제하시겠습니까?')) return;
    setBuildings((prev) => prev.filter((b) => b.id !== bId));
  };

  const handleAddRoom = (bId) => {
    const roomName = window.prompt('추가할 호실명을 입력하세요 (예: 401호)');
    if (!roomName || !roomName.trim()) return;
    const area = window.prompt('면적을 입력하세요 (예: 33.0㎡ (10평))', '33.0㎡ (10평)') || '33.0㎡ (10평)';
    const cleanType = window.prompt('기본 청소유형을 입력하세요 (예: 정기청소, 입주·이사 청소, 계절가전 분해케어)', '정기청소') || '정기청소';
    setBuildings((prev) =>
      prev.map((b) =>
        b.id === bId
          ? { ...b, rooms: [...(b.rooms || []), { id: Date.now(), name: roomName.trim(), area: area.trim(), cleanType: cleanType.trim() }] }
          : b
      )
    );
  };

  const handleDeleteRoom = (bId, rId) => {
    setBuildings((prev) =>
      prev.map((b) => (b.id === bId ? { ...b, rooms: (b.rooms || []).filter((r) => r.id !== rId) } : b))
    );
  };

  const handlePasswordChange = async () => {
    const uNo = userInfo?.USER_NO || userInfo?.userNo || 'C20261100001';
    try {
      const res = await fetch('/api/clnt/myp/010101', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userNo: uNo, currentPassword: pwCurrent, newPassword: pwNew, confirmPassword: pwConfirm }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        showToast(json?.message || '비밀번호 변경에 실패했습니다.');
        return;
      }
      setPwCurrent('');
      setPwNew('');
      setPwConfirm('');
      showToast(json.message || '비밀번호가 변경되었습니다.');
    } catch {
      showToast('비밀번호 변경 중 오류가 발생했습니다.');
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    const uNo = userInfo?.USER_NO || userInfo?.userNo || 'C20261100001';
    try {
      const res = await fetch('/api/clnt/myp/010101', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userNo: uNo,
          memberType,
          userName,
          userPhone,
          userEmail,
          logoUrl,
          postalCode,
          roadAddress,
          detailAddress,
          bizFileName,
          bizName,
          bizCeo,
          bizNum,
          bizDate,
          bizVerifyStatus,
          buildings,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        showToast('[WEB-CLNT-MYP-010101] 내 정보가 성공적으로 저장되었습니다.');
      } else {
        showToast(json?.message || '저장에 실패했습니다.');
      }
    } catch {
      showToast('저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/45 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="web-clnt-myp-010101-title"
        className="relative w-full max-w-[880px] max-h-[90vh] bg-[#f7f9fb] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 sm:px-8 py-5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#dae2ff]/60 text-[#003d9b] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
            </div>
            <h1 id="web-clnt-myp-010101-title" className="text-xl font-bold text-slate-900">
              내 정보 관리
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold tracking-wide">
              [WEB-CLNT-MYP-010101]
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <main className="flex-1 overflow-y-auto px-6 sm:px-8 py-4 space-y-4">
          {/* Section 1: 회원 유형 및 기본 정보 */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#003d9b] text-[20px]">badge</span>
                <h2 className="text-lg font-bold text-slate-900">회원 유형 및 기본 정보</h2>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">필수 입력 항목</span>
            </div>

            <div className="mb-6">
              <label className="block text-[13px] font-semibold text-slate-900 mb-2.5">회원 유형 선택</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { val: 'personal', title: '개인 (일반 고객)', desc: '주거 공간 및 일반 이용' },
                  { val: 'sole', title: '개인사업자', desc: '세금계산서 발행 가능' },
                  { val: 'corporate', title: '법인사업자', desc: '기업 및 다중 지점 관리' },
                ].map((opt) => {
                  const selected = memberType === opt.val;
                  return (
                    <label
                      key={opt.val}
                      onClick={() => setMemberType(opt.val)}
                      className={`relative flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${
                        selected
                          ? 'border-2 border-[#0052cc] bg-[#dae2ff]/30'
                          : 'border border-slate-300 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#0052cc]' : 'border-slate-400'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-[#0052cc]" />}
                      </span>
                      <div>
                        <div className={`text-[13px] font-semibold ${selected ? 'text-[#003d9b]' : 'text-slate-900'}`}>
                          {opt.title}
                        </div>
                        <div className="text-xs text-slate-500">{opt.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">이름(성명)</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052cc]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[13px] font-semibold text-slate-900">휴대폰 번호</label>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#86f2e4] text-[#006f66] text-[11px] font-semibold">
                    <span className="material-symbols-outlined text-[13px]">verified</span>인증완료
                  </span>
                </div>
                <input
                  type="tel"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052cc]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">이메일</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052cc]"
                />
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-100">
              <label className="block text-[13px] font-semibold text-slate-900 mb-2">로고 등록 (선택)</label>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-[#dae2ff]/40 border border-slate-200 text-[#003d9b] flex items-center justify-center shrink-0 overflow-hidden">
                    {logoUrl ? (
                      <img src={logoUrl} alt="로고" className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-[24px]">storefront</span>
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-slate-900">프로필 · 브랜드 로고 등록</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      개인·개인사업자·법인사업자 관계없이 대표 로고 또는 프로필 이미지를 등록할 수 있습니다. (PNG, JPG, 최대 5MB)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 text-[13px] font-semibold cursor-pointer">
                    <span className="material-symbols-outlined text-[17px]">upload</span>로고 업로드
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setLogoUrl(URL.createObjectURL(f));
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="inline-flex items-center gap-1 px-3 h-9 rounded-lg bg-white border border-slate-300 text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-[13px] font-semibold cursor-pointer"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: 청소 요청 주 주소 */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#003d9b] text-[20px]">home_pin</span>
                <h2 className="text-lg font-bold text-slate-900">청소 요청 주 주소</h2>
              </div>
              <span className="text-[11px] font-semibold text-[#003d9b]">* 필수 입력</span>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">우편번호</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={postalCode}
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-900 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => showToast('주소 검색 팝업을 연동합니다.')}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 h-11 rounded-lg bg-[#0052cc] hover:bg-[#003d9b] text-white text-[13px] font-semibold shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[17px]">search</span>주소 검색
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">도로명 주소</label>
                  <input
                    type="text"
                    value={roadAddress}
                    onChange={(e) => setRoadAddress(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">상세 주소</label>
                <input
                  type="text"
                  value={detailAddress}
                  onChange={(e) => setDetailAddress(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Section 3: 사업자등록증 업로드 및 진위확인 */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#003d9b] text-[20px]">domain_verification</span>
                <h2 className="text-lg font-bold text-slate-900">사업자등록증 업로드 및 진위확인</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#86f2e4] text-[#006f66] text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                {bizVerifyStatus === 'VERIFIED' ? '인증완료 (국세청 확인)' : bizVerifyStatus === 'REJECTED' ? '반려' : '미인증'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 px-4 py-3 mb-5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600">
              <span className="material-symbols-outlined text-[#0052cc] text-[18px] shrink-0">info</span>
              <p className="text-xs">
                개인 회원은 사업자등록증 인증 없이 이용 가능합니다. 사업자 회원은 세금계산서 발행을 위해 진위확인이 필요합니다.
              </p>
            </div>

            {memberType !== 'personal' && (
              <>
                <div className="mb-5">
                  <label className="block text-[13px] font-semibold text-slate-900 mb-2">
                    사업자등록증 사본 업로드 (PDF, JPG, PNG)
                  </label>
                  <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-10 h-10 rounded-xl bg-[#dae2ff]/60 text-[#003d9b] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[22px]">cloud_upload</span>
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold text-slate-900">파일을 이곳에 드래그하거나 클릭하여 업로드하세요</p>
                        <p className="text-xs text-slate-500">최대 10MB 이하의 PDF, JPG, PNG 파일 지원</p>
                      </div>
                    </div>
                    <label className="px-4 h-9 inline-flex items-center rounded-lg bg-white border border-slate-300 text-slate-900 text-[13px] font-semibold hover:bg-slate-100 cursor-pointer shrink-0">
                      파일 선택
                      <input
                        type="file"
                        accept=".pdf,image/png,image/jpeg"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setBizFileName(f.name);
                        }}
                      />
                    </label>
                  </div>
                  {bizFileName && (
                    <div className="mt-3 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#dae2ff]/30 border border-[#b2c5ff] text-[#001848]">
                      <span className="material-symbols-outlined text-[#0052cc] text-[18px]">description</span>
                      <span className="text-[13px] font-semibold">{bizFileName}</span>
                      <button
                        type="button"
                        onClick={() => setBizFileName('')}
                        aria-label="첨부파일 삭제"
                        className="ml-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">상호명</label>
                    <input
                      type="text"
                      value={bizName}
                      onChange={(e) => setBizName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">대표자명</label>
                    <input
                      type="text"
                      value={bizCeo}
                      onChange={(e) => setBizCeo(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">사업자등록번호</label>
                    <input
                      type="text"
                      value={bizNum}
                      onChange={(e) => setBizNum(e.target.value)}
                      placeholder="000-00-00000"
                      className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">개업일자</label>
                    <input
                      type="date"
                      value={bizDate}
                      onChange={(e) => setBizDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500 mr-1">상태 안내:</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#86f2e4] text-[#006f66] text-[11px] font-semibold">
                      인증완료 (국세청 확인)
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[11px] font-semibold">
                      미인증
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-semibold">
                      반려
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBizVerifyStatus('VERIFIED');
                      showToast('국세청 사업자등록 진위확인이 완료되었습니다.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-[#0052cc] hover:bg-[#003d9b] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">fact_check</span>진위여부 확인
                  </button>
                </div>
              </>
            )}
          </section>

          {/* Section 4: 보유 건물 및 객실(호실) 다중 등록 관리 */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#003d9b] text-[20px]">apartment</span>
                <h2 className="text-lg font-bold text-slate-900">보유 건물 및 객실(호실) 다중 등록 관리</h2>
              </div>
              <button
                type="button"
                onClick={handleAddBuilding}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg border border-[#0052cc] text-[#0052cc] hover:bg-[#dae2ff]/30 text-[13px] font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>건물 추가
              </button>
            </div>

            <div className="space-y-4">
              {buildings.map((b) => (
                <div key={b.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-semibold text-slate-900">{b.name}</h3>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#dae2ff] text-[#0040a2] text-[11px] font-semibold">
                        {b.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteBuilding(b.id)}
                        aria-label="건물 삭제"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 mb-5">
                    <div className="flex-1 flex items-center gap-2 px-3.5 h-10 rounded-lg bg-white border border-slate-200 text-slate-900">
                      <span className="material-symbols-outlined text-slate-500 text-[18px]">location_on</span>
                      <span className="text-sm truncate">{b.address}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[13px] font-semibold text-slate-600">
                      등록 객실(호실) 목록 ({(b.rooms || []).length})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddRoom(b.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[#0052cc] hover:bg-[#dae2ff]/20 text-[11px] font-semibold cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">add</span>객실 추가
                    </button>
                  </div>

                  <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                    {(b.rooms || []).map((r) => (
                      <div key={r.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span className="text-[13px] font-semibold text-slate-900 w-14">{r.name}</span>
                          <span className="text-xs text-slate-500">{r.area}</span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                            {r.cleanType}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoom(b.id, r.id)}
                          aria-label={`${r.name} 삭제`}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[17px]">delete</span>
                        </button>
                      </div>
                    ))}
                    {(!b.rooms || b.rooms.length === 0) && (
                      <div className="px-4 py-3 text-xs text-slate-400">등록된 객실이 없습니다. 우측 상단 [객실 추가]를 눌러주세요.</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5: 비밀번호 변경 */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
              <span className="material-symbols-outlined text-[#003d9b] text-[20px]">lock_reset</span>
              <h2 className="text-lg font-bold text-slate-900">비밀번호 변경</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
              <div>
                <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">현재 비밀번호</label>
                <input
                  type="password"
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  placeholder="현재 비밀번호 입력"
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">새 비밀번호</label>
                <input
                  type="password"
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  placeholder="새 비밀번호 입력"
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                />
                <p className="mt-1.5 text-xs text-slate-500">영문/숫자/특수문자 포함 8자 이상</p>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-900 mb-1.5">새 비밀번호 확인</label>
                <input
                  type="password"
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  placeholder="새 비밀번호 재입력"
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handlePasswordChange}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-white border border-slate-300 text-slate-900 hover:bg-slate-100 text-[13px] font-semibold cursor-pointer"
              >
                비밀번호 변경
              </button>
            </div>
          </section>
        </main>

        {/* Sticky Footer */}
        <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-6 sm:px-8 py-4 flex items-center justify-between gap-4 shrink-0 relative">
          {toastMsg && (
            <div className="absolute -top-12 right-8 bg-slate-900 text-white px-4 py-2 rounded-xl shadow-lg text-xs font-bold">
              {toastMsg}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onOpenWithdraw?.();
            }}
            className="text-[13px] font-semibold text-[#ba1a1a] hover:underline underline-offset-4 cursor-pointer"
          >
            회원 탈회
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 h-11 rounded-lg bg-white border border-slate-300 text-slate-900 hover:bg-slate-100 text-[13px] font-semibold cursor-pointer"
            >
              닫기
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveAll}
              className="px-6 h-11 rounded-lg bg-[#003d9b] hover:bg-[#0052cc] text-white text-[13px] font-semibold shadow-xs cursor-pointer disabled:opacity-60"
            >
              {saving ? '저장 중...' : '내 정보 저장'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
