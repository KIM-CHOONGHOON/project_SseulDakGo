/**
 * ============================================================================
 * [프론트엔드 화면] 화면 ID: WEB-ADMN-SYS-020000 (공통·오류 메시지 관리)
 * 파일 경로: SseulDakGo_Web/Admin/frontend/WEB-ADMN-SYS-020000/index.jsx
 * 연동 API : GET/POST/PUT/DELETE /api/admn/sys/020000
 * ============================================================================
 */
import React, { useEffect, useState, useCallback, useRef } from 'react';

const TYPE_BADGE_MAP = {
  ERR: 'bg-error-container text-on-error-container',
  SUC: 'bg-secondary-container text-on-secondary-container',
  INF: 'bg-primary-fixed text-on-primary-fixed-variant',
  WRN: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
};

const PREVIEW_STYLE_MAP = {
  ERR: { wrap: 'bg-error-container text-error', icon: 'error' },
  SUC: { wrap: 'bg-secondary-container text-secondary', icon: 'check_circle' },
  INF: { wrap: 'bg-primary-fixed text-primary', icon: 'info' },
  WRN: { wrap: 'bg-tertiary-fixed text-tertiary', icon: 'warning' },
};

export default function WebAdmnSys020000({ userInfo }) {
  const adminId = userInfo?.USER_NO || 'A20261000001';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [filterDomain, setFilterDomain] = useState('');
  const [filterUseYn, setFilterUseYn] = useState('');
  const [filterKeyword, setFilterKeyword] = useState('');

  const [isNewMode, setIsNewMode] = useState(true);
  const [form, setForm] = useState({
    MSG_CD: '',
    MSG_TYPE_CD: 'INF',
    DOMAIN_CD: 'COM',
    MSG_TITLE: '',
    MSG_TEXT: '',
    USE_YN: 'Y',
    REG_ID: '-',
    REG_DT_FMT: '-',
    MOD_ID: '-',
    MOD_DT_FMT: '-',
  });
  const [toastMsg, setToastMsg] = useState('');
  const textAreaRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        msgTypeCd: filterType,
        domainCd: filterDomain,
        useYn: filterUseYn,
        keyword: filterKeyword,
      });
      const res = await fetch(`/api/admn/sys/020000?${qs.toString()}`);
      const data = await res.json();
      if (data?.success) {
        const list = Array.isArray(data.items) ? data.items : [];
        setItems(list);
      }
    } catch (err) {
      console.error('[WEB-ADMN-SYS-020000] 목록 조회 오류:', err);
    } finally {
      setLoading(false);
    }
  }, [filterType, filterDomain, filterUseYn, filterKeyword]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleSelectRow = (row) => {
    setIsNewMode(false);
    setForm({
      MSG_CD: row.MSG_CD || '',
      MSG_TYPE_CD: row.MSG_TYPE_CD || 'INF',
      DOMAIN_CD: row.DOMAIN_CD || 'COM',
      MSG_TITLE: row.MSG_TITLE || '',
      MSG_TEXT: row.MSG_TEXT || '',
      USE_YN: row.USE_YN || 'Y',
      REG_ID: row.REG_ID || '-',
      REG_DT_FMT: row.REG_DT_FMT || '-',
      MOD_ID: row.MOD_ID || '-',
      MOD_DT_FMT: row.MOD_DT_FMT || '-',
    });
  };

  const handleResetToNew = () => {
    setIsNewMode(true);
    setForm({
      MSG_CD: '',
      MSG_TYPE_CD: 'INF',
      DOMAIN_CD: 'COM',
      MSG_TITLE: '',
      MSG_TEXT: '',
      USE_YN: 'Y',
      REG_ID: '-',
      REG_DT_FMT: '-',
      MOD_ID: '-',
      MOD_DT_FMT: '-',
    });
  };

  const handleInsertVar = (token) => {
    const el = textAreaRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, MSG_TEXT: prev.MSG_TEXT + token }));
      return;
    }
    const start = el.selectionStart ?? form.MSG_TEXT.length;
    const end = el.selectionEnd ?? form.MSG_TEXT.length;
    const nextText = form.MSG_TEXT.slice(0, start) + token + form.MSG_TEXT.slice(end);
    setForm((prev) => ({ ...prev, MSG_TEXT: nextText }));
    setTimeout(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + token.length;
    }, 0);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.MSG_CD.trim() || !form.MSG_TEXT.trim()) {
      showToast('메시지 코드와 출력 메시지 본문은 필수입니다.');
      return;
    }
    try {
      const res = await fetch('/api/admn/sys/020000', {
        method: isNewMode ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, adminId }),
      });
      const data = await res.json();
      if (data?.success) {
        showToast(data.message || '저장되었습니다.');
        fetchList();
        if (isNewMode) setIsNewMode(false);
      } else {
        showToast(data?.message || '저장에 실패했습니다.');
      }
    } catch {
      showToast('서버 통신 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async () => {
    if (isNewMode || !form.MSG_CD) return;
    try {
      const res = await fetch(`/api/admn/sys/020000?msgCd=${encodeURIComponent(form.MSG_CD)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data?.success) {
        showToast('삭제되었습니다.');
        handleResetToNew();
        fetchList();
      } else {
        showToast(data?.message || '삭제에 실패했습니다.');
      }
    } catch {
      showToast('삭제 중 오류가 발생했습니다.');
    }
  };

  const previewStyle = PREVIEW_STYLE_MAP[form.MSG_TYPE_CD] || PREVIEW_STYLE_MAP.INF;

  return (
    <div className="flex flex-col gap-6 w-full">
      {toastMsg && (
        <div className="fixed top-24 right-8 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-xl">
          {toastMsg}
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">공통·오류 메시지 관리</h1>
            <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-mono font-semibold">
              WEB-ADMN-SYS-020000
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            TB_COM_MSG 테이블 기반 시스템 공통·오류·안내·경고 메시지 및 치환 변수({'{0}'}, {'{1}'}) 통합 관리
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetToNew}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>신규 메시지 등록</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 md:p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">메시지 유형</label>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-full h-10 rounded-lg border border-slate-300 bg-white text-xs px-2.5">
              <option value="">전체</option>
              <option value="SUC">정상 (SUC)</option>
              <option value="ERR">오류 (ERR)</option>
              <option value="INF">안내 (INF)</option>
              <option value="WRN">경고 (WRN)</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">도메인</label>
            <select value={filterDomain} onChange={(e) => setFilterDomain(e.target.value)} className="w-full h-10 rounded-lg border border-slate-300 bg-white text-xs px-2.5">
              <option value="">전체</option>
              <option value="COM">공통 (COM)</option>
              <option value="CLNT">고객 (CLNT)</option>
              <option value="SRVC">시공사 (SRVC)</option>
              <option value="ADMN">관리자 (ADMN)</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">사용 여부</label>
            <select value={filterUseYn} onChange={(e) => setFilterUseYn(e.target.value)} className="w-full h-10 rounded-lg border border-slate-300 bg-white text-xs px-2.5">
              <option value="">전체</option>
              <option value="Y">사용 (Y)</option>
              <option value="N">미사용 (N)</option>
            </select>
          </div>
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">통합 검색</label>
            <input
              value={filterKeyword}
              onChange={(e) => setFilterKeyword(e.target.value)}
              placeholder="메시지 코드, 제목, 본문 검색"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs"
            />
          </div>
          <div className="lg:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFilterType('');
                setFilterDomain('');
                setFilterUseYn('');
                setFilterKeyword('');
              }}
              className="flex-1 h-10 px-3 rounded-lg bg-slate-100 border-2 border-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              초기화
            </button>
            <button
              type="button"
              onClick={fetchList}
              className="flex-1 h-10 px-3 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer"
            >
              조회
            </button>
          </div>
        </div>
      </section>

      {/* Master-Detail 2-Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: List */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">메시지 목록</h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">총 {items.length}건</span>
            </div>
            <span className="text-xs text-slate-400 font-mono">TB_COM_MSG</span>
          </div>
          <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600">메시지 코드</th>
                  <th className="py-3 px-3 text-xs font-semibold text-slate-600">유형</th>
                  <th className="py-3 px-3 text-xs font-semibold text-slate-600">도메인</th>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600">메시지 제목</th>
                  <th className="py-3 px-3 text-xs font-semibold text-slate-600 text-center">사용</th>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-right">수정일시</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-500">조회 중입니다...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-500">조회된 메시지가 없습니다.</td>
                  </tr>
                ) : (
                  items.map((row) => {
                    const selected = !isNewMode && form.MSG_CD === row.MSG_CD;
                    return (
                      <tr
                        key={row.MSG_CD}
                        onClick={() => handleSelectRow(row)}
                        className={`cursor-pointer transition-colors ${selected ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                      >
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">{row.MSG_CD}</td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${TYPE_BADGE_MAP[row.MSG_TYPE_CD] || TYPE_BADGE_MAP.INF}`}>
                            {row.MSG_TYPE_CD}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">{row.DOMAIN_CD}</td>
                        <td className="py-3 px-4 text-xs text-slate-800">{row.MSG_TITLE || '-'}</td>
                        <td className="py-3 px-3 text-center text-xs font-semibold">{row.USE_YN}</td>
                        <td className="py-3 px-4 text-xs text-slate-500 text-right font-mono whitespace-nowrap">{row.MOD_DT_FMT || '-'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Detail Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl shadow-sm p-5 md:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">메시지 상세 및 등록/수정</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#003d9b] text-xs font-bold">
              {isNewMode ? '신규 등록' : '수정 모드'}
            </span>
          </div>
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">메시지 코드 (MSG_CD) *</label>
              <input
                value={form.MSG_CD}
                disabled={!isNewMode}
                onChange={(e) => setForm({ ...form, MSG_CD: e.target.value })}
                placeholder="예: MSG_SUC_COM_00001"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-xs disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">메시지 유형 (MSG_TYPE_CD) *</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { cd: 'SUC', label: 'SUC:정상' },
                  { cd: 'ERR', label: 'ERR:오류' },
                  { cd: 'INF', label: 'INF:안내' },
                  { cd: 'WRN', label: 'WRN:경고' },
                ].map((t) => {
                  const active = form.MSG_TYPE_CD === t.cd;
                  return (
                    <button
                      key={t.cd}
                      type="button"
                      onClick={() => setForm({ ...form, MSG_TYPE_CD: t.cd })}
                      className={`py-2 rounded-lg text-xs font-bold cursor-pointer border-2 ${
                        active
                          ? 'bg-[#003d9b] border-[#003d9b] text-white'
                          : 'bg-slate-100 border-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">도메인 구분</label>
                <select value={form.DOMAIN_CD} onChange={(e) => setForm({ ...form, DOMAIN_CD: e.target.value })} className="w-full h-10 rounded-lg border border-slate-300 text-xs px-2.5">
                  <option value="COM">COM (공통)</option>
                  <option value="CLNT">CLNT (고객)</option>
                  <option value="SRVC">SRVC (시공사)</option>
                  <option value="ADMN">ADMN (관리자)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">사용 여부</label>
                <select value={form.USE_YN} onChange={(e) => setForm({ ...form, USE_YN: e.target.value })} className="w-full h-10 rounded-lg border border-slate-300 text-xs px-2.5">
                  <option value="Y">사용 (Y)</option>
                  <option value="N">미사용 (N)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">메시지 제목 (MSG_TITLE)</label>
              <input
                value={form.MSG_TITLE}
                onChange={(e) => setForm({ ...form, MSG_TITLE: e.target.value })}
                placeholder="모달 및 배너 타이틀 입력"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-800">출력 메시지 본문 (MSG_TEXT) *</label>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => handleInsertVar('{0}')} className="px-2 py-0.5 rounded-full bg-slate-100 border-2 border-slate-100 text-slate-700 text-[11px] font-mono cursor-pointer">+ {'{0}'}</button>
                  <button type="button" onClick={() => handleInsertVar('{1}')} className="px-2 py-0.5 rounded-full bg-slate-100 border-2 border-slate-100 text-slate-700 text-[11px] font-mono cursor-pointer">+ {'{1}'}</button>
                </div>
              </div>
              <textarea
                ref={textAreaRef}
                value={form.MSG_TEXT}
                onChange={(e) => setForm({ ...form, MSG_TEXT: e.target.value })}
                rows={3}
                className="w-full p-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            {/* Live Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold text-slate-500 mb-2">실시간 모달 미리보기 (Live Preview)</div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${previewStyle.wrap}`}>
                  <span className="material-symbols-outlined text-[20px]">{previewStyle.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">{form.MSG_TITLE || '메시지 제목'}</h3>
                  <p className="text-xs text-slate-600 mt-1">{form.MSG_TEXT || '출력 메시지 본문이 여기에 표시됩니다.'}</p>
                </div>
              </div>
            </div>

            {/* Audit */}
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 grid grid-cols-2 gap-3 text-[11px] text-slate-600">
              <div>등록: <span className="font-mono">{form.REG_ID} / {form.REG_DT_FMT}</span></div>
              <div>수정: <span className="font-mono">{form.MOD_ID} / {form.MOD_DT_FMT}</span></div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-200">
              <button
                type="button"
                disabled={isNewMode}
                onClick={handleDelete}
                className="h-10 px-4 rounded-lg bg-rose-50 border-2 border-rose-50 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-40"
              >
                삭제
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetToNew}
                  className="h-10 px-4 rounded-lg bg-slate-100 border-2 border-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  신규 초기화
                </button>
                <button
                  type="submit"
                  className="h-10 px-6 rounded-lg bg-[#003d9b] border-2 border-[#003d9b] text-white text-xs font-bold cursor-pointer"
                >
                  저장
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
