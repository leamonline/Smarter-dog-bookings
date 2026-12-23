import React, { useRef, useState } from 'react';
import { useOpenDays } from '../hooks/useOpenDays';
import { useHolidayNotices } from '../hooks/useHolidayNotices';
import { useSalonFacts } from '../hooks/useSalonFacts';
import { formatTime12h } from '../constants/salonFacts';
import { closureLine, isHolidayDate } from '../utils/holidayNotice';
import {
    addDays, dayState, firstWeekToShow, isOpenState, nextClosure, nextDaysFrom, nextDayWithSpace, startOfWeek, toDateKey,
} from '../utils/openDays';

const WEEKS = 5;
const PUBLISHED_DAYS = 180; // get_public_open_days covers today plus 180 days
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const longDate = (date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

// Each state differs in shape as well as colour: a dot, a plus, a bar in a ring,
// stripes, or no tile at all.
const STATES = {
    open: { label: 'Open', tile: 'bg-sky-tint text-ink font-semibold', mark: 'dot' },
    'extra-open': { label: 'Extra opening', tile: 'bg-sky-tint text-ink font-semibold ring-2 ring-inset ring-brand', mark: 'plus' },
    full: { label: 'Fully booked', tile: 'bg-white text-ink ring-1 ring-inset ring-control', mark: 'full' },
    'holiday-closed': { label: 'Closed for a holiday', tile: 'day-striped text-ink', mark: null },
    closed: { label: 'Closed', tile: 'text-quiet', mark: null },
};
const LEGEND = ['open', 'extra-open', 'full', 'holiday-closed', 'closed'];

const Mark = ({ type }) => {
    if (!type) return null;
    return (
        <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {type === 'dot' && <circle cx="6" cy="6" r="3" fill="currentColor" stroke="none" />}
            {type === 'plus' && <path d="M6 2v8M2 6h8" />}
            {type === 'full' && <><circle cx="6" cy="6" r="4.75" strokeWidth="1.5" /><path d="M4 6h4" strokeWidth="1.5" /></>}
        </svg>
    );
};

const markColour = (state) => (state === 'full' ? 'text-quiet' : 'text-brand');

const Placeholder = ({ loading }) => (
    <div className="p-5 sm:p-7">
        <p role="status" className="text-body text-ink">
            {loading ? 'Checking opening days…' : 'Opening days are currently unavailable. Please try again later.'}
        </p>
        {!loading && <p className="mt-2 text-body text-quiet">You can still book online, where you’ll see every open day.</p>}
        {loading && (
            <div className="mt-6 grid grid-cols-7 gap-1 sm:gap-1.5" aria-hidden="true">
                {Array.from({ length: WEEKS * 7 }, (_, i) => <span key={i} className="h-13 rounded-control bg-paper-deep" />)}
            </div>
        )}
    </div>
);

const DayDetail = ({ date, state, hours, reopens, next, onPick, onBookClick }) => {
    const open = state === 'open';
    const lines = {
        open: hours && !hours.closed
            ? `${formatTime12h(hours.open)} to ${formatTime12h(hours.close)}. You’ll see the times left when you book.`
            : 'You’ll see the times left when you book.',
        'extra-open': 'An extra day on top of our usual week. You’ll see the times left when you book.',
        full: 'Every place that day has gone.',
        'holiday-closed': reopens ? `We’re back on ${longDate(reopens)}.` : 'We’re having a break.',
        closed: 'Not one of our opening days.',
    };
    return (
        <div className="p-5 sm:p-7 flex flex-col items-start" aria-live="polite">
            <p className="title text-[22px]">{longDate(date)}</p>
            <p className="mt-2 flex items-center gap-2 text-body font-semibold">
                <span className={markColour(state)}><Mark type={STATES[state].mark} /></span>
                {STATES[state].label}
            </p>
            <p className="mt-1 text-body text-quiet">{lines[state]}</p>
            {open || state === 'extra-open' ? (
                onBookClick && (
                    <button type="button" onClick={() => onBookClick('Opening Calendar')} className="btn btn-lead mt-5 max-md:hidden">
                        Book your visit
                    </button>
                )
            ) : (
                next && (
                    <button type="button" onClick={() => onPick(next)} className="btn btn-quiet mt-5 text-small!">
                        Next space: {longDate(next)}
                    </button>
                )
            )}
        </div>
    );
};

/**
 * The opening calendar: five weeks at a time, for as far ahead as the diary
 * publishes. Nothing is claimed about any day until the diary has answered.
 */
const OpenDaysCalendar = ({ onBookClick }) => {
    const diary = useOpenDays();
    const holidays = useHolidayNotices();
    const facts = useSalonFacts();
    const [page, setPage] = useState(0);
    const [picked, setPicked] = useState(null);
    const gridRef = useRef(null);

    if (!diary) {
        return (
            <div className="bg-white rounded-panel shadow-rest text-left">
                <Placeholder loading={diary === undefined} />
            </div>
        );
    }

    const { overrides, fullDays } = diary;
    const today = addDays(new Date(), 0);
    const lastDay = addDays(today, PUBLISHED_DAYS);
    const stateOf = (date) => {
        const state = dayState(date, overrides, fullDays);
        return state === 'closed' && isHolidayDate(holidays, toDateKey(date)) ? 'holiday-closed' : state;
    };

    const firstWeek = firstWeekToShow({ today, weeks: WEEKS, range: PUBLISHED_DAYS, overrides });
    const thisWeek = startOfWeek(today);
    const pageStart = addDays(firstWeek, page * WEEKS * 7);
    const start = pageStart < thisWeek ? thisWeek : pageStart; // no rows from before this week
    const dates = nextDaysFrom(start, WEEKS * 7);
    const inRange = (date) => date >= today && date <= lastDay;
    const hasEarlier = start > thisWeek;
    const hasLater = addDays(start, WEEKS * 7) <= lastDay;

    const spaceFrom = (from) => nextDayWithSpace({ from, days: PUBLISHED_DAYS, overrides, fullDays });
    const visible = dates.filter(inRange);
    const selected = picked || spaceFrom(today) || visible[0];
    const selectedState = stateOf(selected);
    const selectedKey = toDateKey(selected);
    // One tab stop for the whole grid: the selected day, or the first day on show.
    const tabKey = visible.some((d) => toDateKey(d) === selectedKey) ? selectedKey : toDateKey(visible[0]);

    const closure = nextClosure({ today, overrides, holidays });
    const reopens = nextDaysFrom(selected, 60).find((date) => isOpenState(dayState(date, overrides)));
    const next = spaceFrom(selected);

    const pick = (date, focus = false) => {
        setPicked(date);
        const weeks = Math.round((startOfWeek(date) - firstWeek) / (7 * 86_400_000));
        setPage(Math.floor(weeks / WEEKS));
        if (focus) requestAnimationFrame(() => gridRef.current?.querySelector(`[data-day="${toDateKey(date)}"]`)?.focus());
    };

    const onKeyDown = (event) => {
        const key = event.target.dataset?.day;
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
        if (!key || !step) return;
        event.preventDefault();
        const [y, m, d] = key.split('-').map(Number);
        const target = addDays(new Date(y, m - 1, d), step);
        if (inRange(target)) pick(target, true);
    };

    const monthYear = (date) => date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    const [first, last] = [visible[0], visible[visible.length - 1]];
    const heading = monthYear(first) === monthYear(last)
        ? monthYear(first)
        : `${first.toLocaleDateString('en-GB', first.getFullYear() === last.getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' })} to ${monthYear(last)}`;

    return (
        <div className="bg-white text-ink rounded-panel shadow-rest text-left overflow-hidden">
            {closure && (
                <p className="bg-sun-tint px-5 sm:px-7 py-4 text-body font-medium" data-closure-line>
                    {closureLine(closure, today)}
                </p>
            )}
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="px-3 py-5 sm:p-7">
                    <div className="flex items-center justify-between gap-3 px-2 sm:px-0">
                        <h3 className="title text-[17px] sm:text-[22px]" aria-live="polite">{heading}</h3>
                        <div className="flex gap-1 shrink-0">
                            {[['Earlier weeks', hasEarlier, -1, 'M10 3.5 5.5 8l4.5 4.5'], ['Later weeks', hasLater, 1, 'M6 3.5 10.5 8 6 12.5']].map(([label, enabled, by, d]) => (
                                <button
                                    key={label}
                                    type="button"
                                    aria-label={label}
                                    disabled={!enabled}
                                    onClick={() => setPage(page + by)}
                                    className="w-11 h-11 rounded-full grid place-items-center transition-[background-color,transform] duration-150 hover:bg-paper-deep active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    <svg viewBox="0 0 16 16" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
                                </button>
                            ))}
                        </div>
                    </div>

                    <table role="grid" aria-label="Opening days" className="mt-3 w-full table-fixed border-separate border-spacing-1 sm:border-spacing-1.5" ref={gridRef} onKeyDown={onKeyDown}>
                        <thead>
                            <tr>
                                {WEEKDAYS.map((day) => (
                                    <th key={day} scope="col" className="pb-1 text-center text-note font-medium text-quiet">
                                        <span className="sr-only">{day}</span>
                                        <span aria-hidden="true">{day.slice(0, 3)}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: WEEKS }, (_, week) => (
                                <tr key={week}>
                                    {dates.slice(week * 7, week * 7 + 7).map((date) => {
                                        const key = toDateKey(date);
                                        if (!inRange(date)) return <td key={key} />;
                                        const state = stateOf(date);
                                        const isSelected = key === selectedKey;
                                        const isToday = key === toDateKey(today);
                                        const style = STATES[state];
                                        const name = `${longDate(date)}: ${style.label}`;
                                        return (
                                            <td key={key} aria-selected={isSelected} className="p-0">
                                                <button
                                                    type="button"
                                                    data-day={key}
                                                    data-state={state}
                                                    aria-label={name}
                                                    aria-current={isToday ? 'date' : undefined}
                                                    tabIndex={key === tabKey ? 0 : -1}
                                                    onClick={() => pick(date)}
                                                    className={`w-full h-13 rounded-control flex flex-col items-center justify-center text-body leading-none tabular-nums transition-transform duration-200 ease-spring active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand ${isSelected ? 'bg-brand text-white font-semibold' : style.tile}`}
                                                >
                                                    {date.getDate()}
                                                    <span className={`mt-1 h-3 ${isSelected ? 'text-white' : markColour(state)}`}><Mark type={style.mark} /></span>
                                                </button>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <ul className="mt-4 px-2 sm:px-0 flex flex-wrap gap-x-5 gap-y-2 text-note text-quiet" aria-label="What the calendar shows">
                        {LEGEND.map((state) => (
                            <li key={state} className="inline-flex items-center gap-2">
                                <span className={`w-6 h-6 rounded-lg grid place-items-center ${state === 'closed' ? 'text-[13px] text-quiet' : STATES[state].tile}`} aria-hidden="true">
                                    {state === 'closed' ? '8' : <span className={markColour(state)}><Mark type={STATES[state].mark} /></span>}
                                </span>
                                {STATES[state].label}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="border-t lg:border-t-0 lg:border-l border-line">
                    <DayDetail
                        date={selected}
                        state={selectedState}
                        hours={facts.businessHours?.[WEEKDAYS[(selected.getDay() + 6) % 7]]}
                        reopens={reopens}
                        next={next}
                        onPick={pick}
                        onBookClick={onBookClick}
                    />
                    <p className="px-5 sm:px-7 pb-6 sm:pb-7 text-small text-quiet">
                        <strong className="text-ink font-semibold">New here?</strong> Set up your account first. We check every sign-up ourselves on salon days (Monday to Wednesday), so we know a bit about your dog before we meet.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OpenDaysCalendar;
