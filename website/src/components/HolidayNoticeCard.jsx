import React from 'react';
import { useHolidayNotices } from '../hooks/useHolidayNotices';
import { holidayCopy } from '../utils/holidayNotice';

// Prominent holiday card for the homepage hero. Renders nothing unless the
// booking database confirms a scheduled holiday, so a quiet failure can never
// invent a closure or a reopening date.
const HolidayNoticeCard = ({ onBookClick, children = null }) => {
    const notices = useHolidayNotices();
    if (notices.length === 0) return children;

    return (
        <div className="mt-8 flex flex-col gap-4 max-w-md">
            {notices.map((notice) => {
                const copy = holidayCopy(notice);
                return (
                    <section
                        key={notice.id}
                        aria-labelledby={`holiday-notice-${notice.id}`}
                        className="rounded-card bg-white shadow-rest p-5 md:p-6"
                    >
                        <h2 id={`holiday-notice-${notice.id}`} className="title text-[22px]">
                            {copy.title}
                        </h2>
                        <p className="mt-2 text-body text-quiet">{copy.text}</p>
                        <button type="button" onClick={() => onBookClick('Holiday Notice')} className="btn btn-lead mt-5">
                            Book for our return
                        </button>
                    </section>
                );
            })}
        </div>
    );
};

export default HolidayNoticeCard;
