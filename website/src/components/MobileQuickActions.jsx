import React, { useEffect, useRef } from 'react';
import { colors } from '../constants/colors';
import { trackEvent } from '../utils/analytics';
import { useSalonFacts } from '../hooks/useSalonFacts';
import { whatsAppUrl } from '../constants/salonFacts';

const MobileQuickActions = ({ onBookClick }) => {
    const facts = useSalonFacts();
    const barRef = useRef(null);
    useEffect(() => {
        const update = () => document.documentElement.style.setProperty('--booking-bar-height', `${barRef.current?.getBoundingClientRect().height ?? 0}px`);
        update();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
        if (barRef.current) observer?.observe(barRef.current);
        return () => {
            observer?.disconnect();
            document.documentElement.style.removeProperty('--booking-bar-height');
        };
    }, []);
    const handleWhatsAppClick = () => {
        trackEvent('Engagement', 'Click WhatsApp', 'Mobile Quick Actions');
    };

    return (
        <nav
            ref={barRef}
            aria-label="Quick actions"
            className="fixed bottom-0 left-0 right-0 z-40 md:hidden pointer-events-none"
        >
            <div
                className="mx-3 mb-[max(0.75rem,env(safe-area-inset-bottom))] rounded-2xl border p-2 shadow-2xl pointer-events-auto backdrop-blur-md"
                style={{
                    // Derived from the token so it cannot drift again: this bar
                    // floats over the page and had the old off-white's value
                    // (#FAF9F6) frozen into an rgba literal, which left it a
                    // cool near-white island once the paper turned cream. `F0`
                    // is the 0.94 alpha it always had.
                    backgroundColor: `${colors.offWhite}F0`,
                    borderColor: `${colors.plum}26`,
                }}
            >
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => onBookClick?.('Mobile Quick Actions')}
                        className="flex items-center justify-center min-h-12 rounded-xl px-2 py-2 font-bold text-sm focus-visible:outline-offset-2"
                        style={{ backgroundColor: colors.yellow, color: colors.plum }}
                    >
                        Book now
                    </button>
                    <a
                        href={whatsAppUrl(facts.businessPhone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWhatsAppClick}
                        className="flex items-center justify-center min-h-12 rounded-xl px-2 py-2 font-bold text-sm focus-visible:outline-offset-2 text-center border-2"
                        style={{ borderColor: colors.plum, color: colors.plum }}
                    >
                        WhatsApp us
                    </a>
                </div>
            </div>
        </nav>
    );
};

export default MobileQuickActions;
