import React from 'react';
import { colors } from '../constants/colors';
import { useOpenDays } from '../hooks/useOpenDays';
import { dayState, nextClosure, nextDaysFrom, planOpenDaysStrip } from '../utils/openDays';
import { useHolidayNotices } from '../hooks/useHolidayNotices';
import { closureLine, formatHolidayDate } from '../utils/holidayNotice';

const DAY_LABEL = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };

// Opaque backgrounds only -- a translucent chip over the CTA's brand-blue
// band composites to a colour axe/WCAG checks against directly, and a
// semi-transparent white-on-white ("closed") measured well under the
// required 4.5:1 contrast ratio once blended with the band behind it.
// Text that sits on the band itself (the holiday line, the legend) is white:
// 6.2:1 on brand blue, where charcoal would be 2.7:1.
// Each state also has its own mark or outline, so none relies on colour.
const STATE_STYLE = {
    open: { bg: '#FFFFFF', color: colors.plum, label: 'Open', mark: <circle cx="6" cy="6" r="3" fill="currentColor" stroke="none" /> },
    closed: { bg: colors.plum, color: '#FFFFFF', label: 'Closed' },
    'extra-open': { bg: colors.cyan, color: colors.plum, label: 'Extra opening', mark: <path d="M6 2v8M2 6h8" /> },
    full: { bg: colors.blueBand, color: '#FFFFFF', outline: true, label: 'Fully booked', mark: <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /> },
    'holiday-closed': { bg: colors.yellow, color: colors.plum, label: 'Closed for a holiday', mark: <path d="M4 2.5v7M8 2.5v7" /> },
};
const LEGEND = ['open', 'extra-open', 'full', 'holiday-closed', 'closed'];

const Mark = ({ state }) => (
    <svg viewBox="0 0 12 12" className="block mx-auto w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        {STATE_STYLE[state].mark}
    </svg>
);

const chipStyle = ({ bg, color, outline }) => ({
    backgroundColor: bg,
    color,
    boxShadow: outline ? 'inset 0 0 0 2px #FFFFFF' : undefined,
});

// Compact "next two weeks" open/closed strip -- not a full calendar grid, so
// it fits inside a CTA banner rather than needing its own page section.
const OpenDaysCalendar = ({ days = 14 }) => {
    const diary = useOpenDays();
    const holidays = useHolidayNotices();
    if (!diary) {
        return (
            <p role="status" className="mt-6 body-font text-white">
                {diary === undefined
                    ? 'Checking opening days…'
                    : 'Opening days are currently unavailable. Please try again later.'}
            </p>
        );
    }

    const { overrides, fullDays } = diary;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const plan = planOpenDaysStrip({ today, count: days, overrides, holidays });
    const dates = nextDaysFrom(plan.start, days);
    const closure = plan.holiday ? null : nextClosure({ today, overrides, holidays });
    const listLabel = plan.holiday
        ? `Opening days for the two weeks after we reopen on ${formatHolidayDate(plan.holiday.reopens_on)}`
        : 'Opening days for the next two weeks';

    return (
        <div className="mt-6">
            {plan.holiday && (
                <p
                    className="body-font text-base font-semibold mb-3"
                    style={{ color: '#FFFFFF' }}
                >
                    We’re closed for a holiday until {formatHolidayDate(plan.holiday.reopens_on)}. Here’s when we’re open once we’re back:
                </p>
            )}
            {closure && (
                <p className="body-font text-base font-semibold mb-3" style={{ color: '#FFFFFF' }}>
                    {closureLine(closure, today)}
                </p>
            )}
            <div
                className="flex flex-wrap justify-center gap-2"
                role="list"
                aria-label={listLabel}
            >
                {dates.map((date) => {
                    const state = dayState(date, overrides, fullDays);
                    const style = STATE_STYLE[state];
                    const label = date.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                    });
                    return (
                        <div
                            key={date.toISOString()}
                            role="listitem"
                            title={`${label}: ${style.label}`}
                            aria-label={`${label}: ${style.label}`}
                            className="w-14 rounded-xl py-2 text-center"
                            style={chipStyle(style)}
                        >
                            <div className="text-[11px] font-semibold">
                                {DAY_LABEL[date.getDay()]}
                            </div>
                            <div className="text-lg font-bold leading-none">{date.getDate()}</div>
                            <div className="h-3 mt-1">{style.mark && <Mark state={state} />}</div>
                        </div>
                    );
                })}
            </div>
            <div
                className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 text-sm"
                style={{ color: '#FFFFFF' }}
            >
                {LEGEND.map((state) => (
                    <span key={state} className="inline-flex items-center gap-1.5">
                        <span
                            className="w-5 h-5 rounded-md inline-grid place-items-center"
                            style={chipStyle(STATE_STYLE[state])}
                            aria-hidden="true"
                        >
                            {STATE_STYLE[state].mark && <Mark state={state} />}
                        </span>
                        {STATE_STYLE[state].label}
                    </span>
                ))}
            </div>
        </div>
    );
};

export default OpenDaysCalendar;
