/**
 * ============================================================================
 * [프론트엔드 모달] 화면 ID: WEB-SRVC-COM-010300 (시공사 청소 요청 푸시 알림 모달)
 * 파일 경로: SseulDakGo_Web/Service/frontend/WEB-SRVC-COM-010300/index.jsx
 * 연동 API : GET/PATCH /api/srvc/com/010300
 * ============================================================================
 */
import React, { useEffect, useState, useCallback } from 'react';

const TYPE_BADGE_CLASS = {
  REGULAR: 'bg-primary-fixed text-on-primary-fixed-variant',
  MOVE_IN: 'bg-secondary-container text-on-secondary-container',
  APPLIANCE: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
};

export default function WebSrvcCom010300Modal({
  isOpen,
  userNo = 'S20261000001',
  onClose,
  onApplyOrder,
  onCountChange,
}) {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [processingSeq, setProcessingSeq] = useState(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/srvc/com/010300?userNo=${encodeURIComponent(userNo)}`);
      const data = await res.json();
      if (data?.success) {
        const list = Array.isArray(data.items) ? data.items : [];
        const cnt = Number(data.unreadCount ?? list.length);
        setItems(list);
        setUnreadCount(cnt);
        onCountChange?.(cnt);
      }
    } catch (err) {
      console.error('[WEB-SRVC-COM-010300] 푸시 알림 목록 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  }, [userNo, onCountChange]);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  if (!isOpen) return null;

  const handleApplyClick = async (item) => {
    if (!item || processingSeq) return;
    setProcessingSeq(item.notiSeq);
    try {
      const res = await fetch('/api/srvc/com/010300', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notiSeq: item.notiSeq, userNo }),
      });
      const data = await res.json();
      const nextCount = Number(
        data?.unreadCount ?? Math.max(0, unreadCount - 1)
      );
      setItems((prev) => prev.filter((row) => row.notiSeq !== item.notiSeq));
      setUnreadCount(nextCount);
      onCountChange?.(nextCount);
      onClose?.();
      onApplyOrder?.(item.orderNo, nextCount);
    } catch (err) {
      console.error('[WEB-SRVC-COM-010300] 청약하기 연동 처리 실패:', err);
    } finally {
      setProcessingSeq(null);
    }
  };

  return (
    <div
      aria-labelledby="modal-title-010300"
      aria-modal="true"
      className="fixed inset-0 bg-on-surface/30 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      role="dialog"
    >
      <div
        className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 상단 섹션 (헤더/타이틀) */}
        <div className="px-6 py-5 border-b border-outline-variant/60 flex items-start justify-between gap-4 bg-surface-container-lowest">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-label-sm text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded border border-outline-variant/50">
                WEB-SRVC-COM-010300
              </span>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                className="font-headline-md text-headline-md text-on-surface font-bold"
                id="modal-title-010300"
              >
                청소 요청 푸시 알림
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-secondary-container text-on-secondary-container">
                미확인 {unreadCount}건
              </span>
            </div>
          </div>
          <button
            aria-label="닫기"
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-150 cursor-pointer"
            type="button"
            onClick={() => onClose?.()}
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* 중단 섹션 (스크롤 목록) */}
        {loading ? (
          <div className="p-12 flex items-center justify-center flex-1 bg-background/50 text-on-surface-variant font-body-md text-body-md">
            푸시 알림을 불러오는 중입니다...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-3 flex-1 bg-background/50">
            <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined text-2xl">notifications_off</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              수신된 청소 요청 알림이 없습니다.
            </p>
          </div>
        ) : (
          <div className="p-6 overflow-y-auto space-y-3 flex-1 bg-background/50">
            {items.map((item) => (
              <div
                key={item.notiSeq}
                className="notification-card bg-surface-container-lowest border border-outline-variant rounded-xl p-4 hover:bg-surface-container-low transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm ${
                        TYPE_BADGE_CLASS[item.cleanTypeCd] || TYPE_BADGE_CLASS.REGULAR
                      }`}
                    >
                      {item.cleanTypeNm}
                    </span>
                    <span className="font-metric-num-sm text-metric-num-sm text-on-surface">
                      {Number(item.totalOrderAmt || 0).toLocaleString()}원
                    </span>
                  </div>
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-on-surface-variant font-body-md text-body-md">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-base text-on-surface-variant">
                        calendar_today
                      </span>
                      청소일자 : {item.hopeWorkDt}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full font-label-sm text-label-sm bg-surface-container text-on-surface-variant">
                      {item.hopeTimeNm}
                    </span>
                    <span className="inline-flex items-center gap-1 text-on-surface font-medium">
                      <span className="material-symbols-outlined text-base text-primary">
                        location_on
                      </span>
                      <span>청소주소 : {item.regionAddr}</span>
                    </span>
                  </div>
                </div>
                <div className="shrink-0 flex sm:justify-end">
                  <button
                    className="apply-btn w-full sm:w-auto px-5 py-2.5 bg-primary-container hover:bg-primary text-on-primary rounded-xl font-label-md text-label-md transition-colors duration-150 cursor-pointer disabled:opacity-50"
                    disabled={processingSeq === item.notiSeq}
                    type="button"
                    onClick={() => handleApplyClick(item)}
                  >
                    {processingSeq === item.notiSeq ? '처리 중...' : '청약하기'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 하단 섹션 (액션 버튼) */}
        <div className="px-6 py-4 border-t border-outline-variant/60 bg-surface-container-lowest flex items-center justify-end gap-3">
          <button
            className="px-5 py-2.5 bg-surface-container-lowest border border-outline-variant hover:bg-surface-container-low text-on-surface rounded-xl font-label-md text-label-md transition-colors duration-150 cursor-pointer"
            type="button"
            onClick={() => onClose?.()}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
