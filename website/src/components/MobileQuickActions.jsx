import React, { useEffect, useRef } from 'react';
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
                className="mx-3 mb-[max(0.75rem,env(safe-area-inset-bottom))] rounded-card p-2 shadow-overlay pointer-events-auto bg-white/90 backdrop-blur-xl"
            >
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => onBookClick?.('Mobile Quick Actions')}
                        className="btn btn-lead px-2! py-2! min-h-12!"
                    >
                        Book now
                    </button>
                    <a
                        href={whatsAppUrl(facts.businessPhone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWhatsAppClick}
                        className="btn btn-quiet px-2! py-2! min-h-12!"
                    >
                        WhatsApp us
                    </a>
                </div>
            </div>
        </nav>
    );
};

export default MobileQuickActions;
