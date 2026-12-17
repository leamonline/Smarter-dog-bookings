import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { colors } from '../constants/colors';
import { initializeAnalytics } from '../utils/analytics';

function readCookieConsent() {
    try {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem('cookieConsent');
    } catch {
        return null;
    }
}

// Only read the saved choice for this page; clicks dismiss via local state.
const subscribe = () => () => {};
const readPrerenderedConsent = () => null;

const CookieConsent = () => {
    // Match the prerendered banner before reading browser storage on hydration.
    const consent = useSyncExternalStore(subscribe, readCookieConsent, readPrerenderedConsent);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        if (readCookieConsent() === 'true') {
            initializeAnalytics();
        }
    }, []);

    const handleChoice = (accepted) => {
        setDismissed(true);
        try {
            localStorage.setItem('cookieConsent', String(accepted));
        } catch {
            // The choice could not be saved. Keep analytics off.
            return;
        }
        if (accepted) initializeAnalytics();
    };

    if (dismissed || consent) return null;

    return (
        <section aria-label="Cookie preferences" className="fixed bottom-[var(--booking-bar-height,0px)] md:bottom-0 left-0 right-0 z-50 max-h-[calc(100dvh-var(--booking-bar-height,0px))] overflow-y-auto p-3 md:p-4 animate-fade-in-up">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-4 md:p-6 md:flex items-center justify-between gap-6 border border-gray-100">
                <div className="mb-3 md:mb-0">
                    <h3 className="heading-font font-bold text-base mb-1" style={{ color: colors.plum }}>
                        Cookie preferences
                    </h3>
                    <p className="body-font text-sm text-gray-600">
                        We use cookies to analyse our traffic and improve your experience.
                        We don't sell your data to anyone.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-2 shrink-0">
                    <button
                        onClick={() => handleChoice(false)}
                        className="min-h-11 px-4 rounded-xl border text-sm font-bold transition-colors hover:bg-gray-100"
                        style={{ color: colors.plum, borderColor: colors.plum }}
                    >
                        Decline
                    </button>
                    <button
                        onClick={() => handleChoice(true)}
                        className="min-h-11 px-4 rounded-xl text-sm font-bold text-white"
                        style={{ backgroundColor: colors.plum }}
                    >
                        Accept
                    </button>
                </div>
            </div>
        </section>
    );
};

export default CookieConsent;
