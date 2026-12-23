import React, { useEffect, useState } from 'react';
import { useHolidayNoticeStatus } from '../hooks/useHolidayNotices';
import { useFocusTrap } from '../hooks/useFocusTrap';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import { trackEvent } from '../utils/analytics';
import { useOpenDays } from '../hooks/useOpenDays';
import { fetchBankHolidayEvents, bankHolidayMondayInWindow } from '../utils/bankHolidayWindow';
import { addDays, dayState } from '../utils/openDays';

const SHOW_DELAY_MS = 1200;

// The popup promises three things: closed on the Monday, open on the Tuesday,
// open on the Thursday. Only say so when the diary agrees. At Christmas it does
// not, and the calendar's closure line gives the real dates instead.
const diaryAgrees = (monday, overrides) =>
    dayState(monday, overrides) === 'holiday-closed'
    && dayState(addDays(monday, 1), overrides) === 'open'
    && dayState(addDays(monday, 3), overrides) === 'extra-open';

const LandingPopup = ({ onBookClick }) => {
    const { notices, verified } = useHolidayNoticeStatus();
    const diary = useOpenDays();
    // A scheduled diary notice outranks the generic bank-holiday copy.
    // Do not flash the popup while the diary response is still pending.
    if (!verified || !diary || notices.length > 0) return null;
    return <BankHolidayPopup overrides={diary.overrides} onBookClick={onBookClick} />;
};

const BankHolidayPopup = ({ overrides, onBookClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const prefersReducedMotion = usePrefersReducedMotion();

    // Close only hides for the current page view. We deliberately don't persist
    // dismissal, so the next visit gets the heads-up again if we're still in
    // the bank-holiday window.
    const handleClose = React.useCallback(() => {
        setIsOpen(false);
    }, []);

    const dialogRef = useFocusTrap(isOpen, handleClose);

    useEffect(() => {
        // Two-phase guard: first ask gov.uk whether we're in a Monday bank-holiday
        // window, then (only if yes) schedule the popup. If the fetch fails for
        // any reason — network, CORS, bad payload — we fail closed and stay quiet.
        let cancelled = false;
        let timer = null;

        fetchBankHolidayEvents()
            .then((events) => {
                if (cancelled) return;
                const monday = bankHolidayMondayInWindow(events);
                if (!monday || !diaryAgrees(monday, overrides)) return;

                timer = setTimeout(() => {
                    if (cancelled) return;
                    setIsOpen(true);
                    trackEvent('Engagement', 'Landing Popup Shown', 'Bank Holiday');
                }, SHOW_DELAY_MS);
            })
            .catch(() => {
                // Silent — better to under-show than to show stale info.
            });

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
        };
    }, [overrides]);

    const handleBookNow = () => {
        trackEvent('Engagement', 'Landing Popup Book Now', 'Bank Holiday');
        handleClose();
        if (typeof onBookClick === 'function') {
            onBookClick('Landing Popup');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-3 overflow-y-auto" role="presentation">
            <div className="fixed inset-0 bg-ink/40" onClick={handleClose} aria-hidden="true" />

            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="landing-popup-title"
                aria-describedby="landing-popup-body"
                className={`relative w-full max-w-md bg-white text-ink rounded-panel shadow-overlay p-6 sm:p-8 max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain ${prefersReducedMotion ? '' : 'animate-fade-in-up'}`}
            >
                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close announcement"
                    className="absolute top-4 right-4 w-11 h-11 rounded-full bg-paper-deep grid place-items-center active:scale-95 transition-transform"
                >
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>
                <h2 id="landing-popup-title" className="title text-[28px] pr-12">Bank holiday hours</h2>
                <div id="landing-popup-body" className="mt-3 text-body space-y-3">
                    <p className="font-semibold">We'll be closed on Bank Holiday Monday.</p>
                    <p className="text-quiet">We reopen on Tuesday and will also be opening on Thursday with extra appointments available.</p>
                </div>
                <button type="button" onClick={handleBookNow} className="btn btn-lead w-full mt-6">Book now</button>
            </div>
        </div>
    );
};

export default LandingPopup;
