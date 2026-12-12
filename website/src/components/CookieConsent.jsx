import React, { useState, useEffect } from 'react';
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

const CookieConsent = () => {
    // localStorage is missing during the build-time prerender. Treat that the
    // same as "no choice yet" so the first render matches a new visitor.
    const [isVisible, setIsVisible] = useState(() => !readCookieConsent());

    useEffect(() => {
        const consent = readCookieConsent();
        if (consent === 'true') {
            initializeAnalytics();
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('cookieConsent', 'true');
        setIsVisible(false);
        initializeAnalytics();
    };

    const handleDecline = () => {
        localStorage.setItem('cookieConsent', 'false');
        setIsVisible(false);
    };

    if (!isVisible) return null;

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
                        onClick={handleDecline}
                        className="min-h-11 px-4 rounded-xl border text-sm font-bold transition-colors hover:bg-gray-100"
                        style={{ color: colors.plum, borderColor: colors.plum }}
                    >
                        Decline
                    </button>
                    <button
                        onClick={handleAccept}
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
