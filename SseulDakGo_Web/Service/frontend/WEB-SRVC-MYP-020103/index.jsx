import React, { useState, useEffect } from 'react';

export default function WebSrvcMyp020103Modal({ isOpen, onClose, cert, onSave, onOpenSearchModal }) {
  const [loading, setLoading] = useState(false);
  const [docType, setDocType] = useState('LICENSE');
  const [serviceCat, setServiceCat] = useState('APPLIANCE');
  const [certNm, setCertNm] = useState('');
  const [issueOrg, setIssueOrg] = useState('');
  const [certNo, setCertNo] = useState('');
  const [acqDt, setAcqDt] = useState('');
  const [expDt, setExpDt] = useState('');
  const [verifyStatus, setVerifyStatus] = useState('심사대기');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [masterGuide, setMasterGuide] = useState('');

  useEffect(() => {
    if (!isOpen || !cert) return;
    setDocType(cert.cat || cert.docType || 'LICENSE');
    setServiceCat(cert.serviceCat || 'APPLIANCE');
    setCertNm(cert.name || cert.certNm || '');
    setIssueOrg(cert.org || cert.issueOrg || '');
    setCertNo(cert.certNo || '');
    setAcqDt(cert.date || cert.acqDt || '');
    setExpDt(cert.expDt || '');
    setVerifyStatus(cert.status || cert.verifyStatus || '심사대기');
    setFileUrl(cert.fileUrl || '');
    setFileName(cert.fileName || (cert.fileUrl ? String(cert.fileUrl).split('/').pop() : ''));
    setMasterGuide('');

    if (cert.certSeq) {
      setLoading(true);
      fetch(`/api/srvc/myp/020103?certSeq=${encodeURIComponent(cert.certSeq)}`)
        .then((res) => res.json())
        .then((json) => {
          if (json?.success && json.data) {
            const d = json.data;
            setDocType(d.docType || cert.cat || 'LICENSE');
            setServiceCat(d.serviceCat || cert.serviceCat || 'APPLIANCE');
            setCertNm(d.certNm || cert.name || '');
            setIssueOrg(d.issueOrg || cert.org || '');
            setCertNo(d.certNo || cert.certNo || '');
            setAcqDt(d.acqDt || cert.date || '');
            setExpDt(d.expDt || '');
            setVerifyStatus(d.verifyStatus || cert.status || '심사대기');
            setFileUrl(d.fileUrl || '');
            setFileName(d.fileUrl ? String(d.fileUrl).split('/').pop() : '');
            setMasterGuide(d.masterGuide || '');
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isOpen, cert]);

  if (!isOpen || !cert) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileUrl(URL.createObjectURL(file));
  };

  const handleApply = () => {
    if (!String(certNm).trim()) {
      window.__openCommonMsgModal?.('MSG_ERR_COM_00001', 'ERR', '자격·수료증 명칭을 입력해주세요.');
      return;
    }
    onSave?.({
      ...cert,
      cat: docType,
      docType,
      serviceCat,
      name: String(certNm).trim(),
      certNm: String(certNm).trim(),
      org: String(issueOrg).trim(),
      issueOrg: String(issueOrg).trim(),
      certNo: String(certNo).trim(),
      date: String(acqDt).trim(),
      acqDt: String(acqDt).trim(),
      expDt: String(expDt).trim(),
      status: verifyStatus,
      fileUrl,
      fileName,
    });
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#0040a2]">edit_document</span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">등록 자격·수료증 변경 모드</h3>
              <p className="text-xs text-slate-500">선택한 자격·수료증의 상세 정보를 수정하고 목록에 반영합니다.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#dae2ff] px-2.5 py-1 text-[11px] font-bold text-[#0040a2] tracking-tight">
              WEB-SRVC-MYP-020103
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
              aria-label="닫기"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* 모달 바디 */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* 안내 배너 */}
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[#0040a2] text-xl">info</span>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  수정 대상: {certNm || '신규 자격·수료증'}
                </div>
                <div className="text-xs text-slate-600">
                  {masterGuide || '변경 내용 반영 후 상단/하단의 "내 정보 저장"을 클릭해야 최종 DB에 저장됩니다.'}
                </div>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0040a2] border border-blue-200">
              {verifyStatus}
            </span>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">상세 정보를 불러오는 중입니다...</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">문서 구분</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0040a2] focus:outline-none"
                  >
                    <option value="LICENSE">자격증 (LICENSE)</option>
                    <option value="COMPLETION">수료증 (COMPLETION)</option>
                    <option value="CAREER">경력·인증서 (CAREER)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">서비스 전문분야</label>
                  <select
                    value={serviceCat}
                    onChange={(e) => setServiceCat(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0040a2] focus:outline-none"
                  >
                    <option value="APPLIANCE">가전 분해케어</option>
                    <option value="MOVE_IN">입주·이사 청소</option>
                    <option value="REGULAR">정기·상가 청소</option>
                    <option value="COMMON">공통·방역·안전</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">자격·수료증 명칭</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={certNm}
                    onChange={(e) => setCertNm(e.target.value)}
                    placeholder="예: 가전제품분해청소관리사 1급"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0040a2] focus:outline-none"
                  />
                  {onOpenSearchModal && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenSearchModal((selected) => {
                          if (!selected) return;
                          setCertNm(selected.comNm || '');
                          if (selected.attrVal1) setDocType(selected.attrVal1);
                          if (selected.parentComCd) setServiceCat(selected.parentComCd);
                          if (selected.attrVal2) setMasterGuide(selected.attrVal2);
                        })
                      }
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">search</span>
                      표준 항목 재검색
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">발급기관</label>
                  <input
                    type="text"
                    value={issueOrg}
                    onChange={(e) => setIssueOrg(e.target.value)}
                    placeholder="예: 한국가전청소협회"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0040a2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">자격/수료 번호</label>
                  <input
                    type="text"
                    value={certNo}
                    onChange={(e) => setCertNo(e.target.value)}
                    placeholder="예: CERT-2026-0012"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0040a2] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">취득일자</label>
                  <input
                    type="text"
                    value={acqDt}
                    onChange={(e) => setAcqDt(e.target.value)}
                    placeholder="예: 2026.03"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0040a2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">만료일자</label>
                  <input
                    type="text"
                    value={expDt}
                    onChange={(e) => setExpDt(e.target.value)}
                    placeholder="예: 영구 또는 2029.03"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0040a2] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">증빙서류 파일</label>
                <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-slate-500">attach_file</span>
                    <span className="truncate text-xs text-slate-600">
                      {fileName || '첨부된 증빙서류가 없습니다.'}
                    </span>
                  </div>
                  <label className="shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100">
                    파일 선택
                    <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileChange} />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 모달 푸터 */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 transition"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-xl bg-[#0040a2] px-5 py-2 text-sm font-bold text-white hover:bg-[#003180] transition shadow-sm"
          >
            변경 내용 반영
          </button>
        </div>
      </div>
    </div>
  );
}
