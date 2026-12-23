import React, { useState, useEffect } from 'react';

const ScrollToTop = () => {
    const [isVisible, setIsVisible] = useState(false);

    // Only after a couple of screens, and only while scrolling back up, so the
    // button never sits over something being read on the way down.
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - last) < 8) return;
            setIsVisible(y < last && y > window.innerHeight * 2);
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <button
            disabled={!isVisible}
            onClick={scrollToTop}
            className={`fixed bottom-[calc(var(--booking-bar-height,5rem)+1rem)] md:bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-white text-ink shadow-overlay flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-xl active-squish ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
            aria-label="Scroll to top"
        >
            <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <polyline points="18 15 12 9 6 15" />
            </svg>
        </button>
    );
};

export default ScrollToTop;
