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
// Three colours answer the only question a visitor has: open, fully booked or
// closed. Each day also carries its state as a word, so none relies on colour.
const OPEN = { backgroundColor: colors.openDay, color: colors.plum };
const FULL = { backgroundColor: colors.yellow, color: colors.plum };
const CLOSED = { backgroundColor: colors.plum, color: '#FFFFFF' };
const STATE_STYLE = {
    open: { chip: OPEN, label: 'Open', word: 'Open' },
    'extra-open': { chip: OPEN, label: 'Extra opening', word: 'Open' },
    full: { chip: FULL, label: 'Fully booked', word: 'Full' },
    closed: { chip: CLOSED, label: 'Closed', word: 'Closed' },
    'holiday-closed': { chip: CLOSED, label: 'Closed for a holiday', word: 'Holiday' },
};
const KEY = ['open', 'full', 'closed'];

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
                            style={style.chip}
                        >
                            <div className="text-[11px] font-semibold">
                                {DAY_LABEL[date.getDay()]}
                            </div>
                            <div className="text-lg font-bold leading-none">{date.getDate()}</div>
                            <div className="text-[11px] font-semibold mt-1">{style.word}</div>
                        </div>
                    );
                })}
            </div>
            <div
                className="flex flex-wrap justify-center gap-x-4 sm:gap-x-6 gap-y-2 mt-5 text-sm sm:text-base font-semibold"
                style={{ color: '#FFFFFF' }}
            >
                {KEY.map((state) => (
                    <span key={state} className="inline-flex items-center gap-1.5">
                        <span className="w-6 h-6 rounded-md" style={STATE_STYLE[state].chip} aria-hidden="true" />
                        {STATE_STYLE[state].label}
                    </span>
                ))}
            </div>
        </div>
    );
};

export default OpenDaysCalendar;
