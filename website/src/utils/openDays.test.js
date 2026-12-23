import { describe, it, expect } from 'vitest';
import {
  buildFullDays, buildOverridesMap, dayState, defaultIsOpen, firstWeekToShow, nextClosure, nextDayWithSpace, startOfWeek, toDateKey,
} from './openDays';

describe('defaultIsOpen', () => {
  it('is true for Monday, Tuesday and Wednesday', () => {
    expect(defaultIsOpen(new Date(2026, 7, 3))).toBe(true); // Monday
    expect(defaultIsOpen(new Date(2026, 7, 4))).toBe(true); // Tuesday
    expect(defaultIsOpen(new Date(2026, 7, 5))).toBe(true); // Wednesday
  });

  it('is false for Thursday through Sunday', () => {
    expect(defaultIsOpen(new Date(2026, 7, 6))).toBe(false); // Thursday
    expect(defaultIsOpen(new Date(2026, 7, 7))).toBe(false); // Friday
    expect(defaultIsOpen(new Date(2026, 7, 8))).toBe(false); // Saturday
    expect(defaultIsOpen(new Date(2026, 7, 9))).toBe(false); // Sunday
  });
});

describe('toDateKey', () => {
  it('formats a local date as zero-padded Y-M-D', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toDateKey(new Date(2026, 11, 25))).toBe('2026-12-25');
  });
});

describe('dayState', () => {
  it('classifies a default-open day with no override as open', () => {
    expect(dayState(new Date(2026, 7, 3), {})).toBe('open');
  });

  it('classifies a default-closed day with no override as closed', () => {
    expect(dayState(new Date(2026, 7, 6), {})).toBe('closed');
  });

  it('classifies a default-closed day opened by an override as extra-open', () => {
    expect(dayState(new Date(2026, 7, 6), { '2026-08-06': true })).toBe('extra-open');
  });

  it('classifies a default-open day closed by an override as holiday-closed', () => {
    expect(dayState(new Date(2026, 7, 3), { '2026-08-03': false })).toBe('holiday-closed');
  });

  it('marks an open day at its daily limit as full, extra openings included', () => {
    const full = new Set(['2026-08-03', '2026-08-06']);
    expect(dayState(new Date(2026, 7, 3), {}, full)).toBe('full');
    expect(dayState(new Date(2026, 7, 6), { '2026-08-06': true }, full)).toBe('full');
  });

  it('never calls a closed day full', () => {
    const full = new Set(['2026-08-03', '2026-08-06']);
    expect(dayState(new Date(2026, 7, 3), { '2026-08-03': false }, full)).toBe('holiday-closed');
    expect(dayState(new Date(2026, 7, 6), {}, full)).toBe('closed');
  });

  it('treats a missing overrides map the same as no override for that date', () => {
    expect(dayState(new Date(2026, 7, 3), undefined)).toBe('open');
    expect(dayState(new Date(2026, 7, 6), undefined)).toBe('closed');
  });
});

describe('buildOverridesMap', () => {
  it('keys by setting_date and coerces is_open to a boolean', () => {
    expect(
      buildOverridesMap([
        { setting_date: '2026-08-06', is_open: true },
        { setting_date: '2026-08-07', is_open: false },
      ]),
    ).toEqual({ '2026-08-06': true, '2026-08-07': false });
  });

  it('ignores rows without a setting_date', () => {
    expect(buildOverridesMap([{ is_open: true }])).toEqual({});
  });

  it('returns an empty map for empty or missing input', () => {
    expect(buildOverridesMap([])).toEqual({});
    expect(buildOverridesMap(undefined)).toEqual({});
  });
});

describe('buildFullDays', () => {
  it('keeps only open days the diary marks as fully booked', () => {
    expect(buildFullDays([
      { setting_date: '2026-08-03', is_open: true, is_fully_booked: true },
      { setting_date: '2026-08-04', is_open: true, is_fully_booked: false },
      { setting_date: '2026-08-05', is_open: false, is_fully_booked: true },
    ])).toEqual(new Set(['2026-08-03']));
    expect(buildFullDays(undefined)).toEqual(new Set());
  });
});

describe('startOfWeek', () => {
  it('starts weeks on a Monday, Sundays included', () => {
    expect(toDateKey(startOfWeek(new Date(2026, 7, 3)))).toBe('2026-08-03');
    expect(toDateKey(startOfWeek(new Date(2026, 7, 9)))).toBe('2026-08-03');
  });
});

describe('nextDayWithSpace', () => {
  const from = new Date(2026, 7, 3);
  it('skips full and closed days', () => {
    const day = nextDayWithSpace({ from, days: 14, overrides: { '2026-08-04': false }, fullDays: new Set(['2026-08-03']) });
    expect(toDateKey(day)).toBe('2026-08-05');
  });

  it('is null when nothing is left', () => {
    expect(nextDayWithSpace({ from, days: 1, overrides: {}, fullDays: new Set(['2026-08-03']) })).toBeNull();
  });
});

describe('nextClosure', () => {
  const today = new Date(2026, 11, 23); // Wed 23 Dec 2026
  const closed = { '2026-12-28': false, '2026-12-29': false, '2026-12-30': false };
  const keys = (closure) => closure && [toDateKey(closure.from), toDateKey(closure.reopens)];

  it('reads the closure and the reopening day from the diary', () => {
    expect(keys(nextClosure({ today, overrides: closed, holidays: [] }))).toEqual(['2026-12-28', '2027-01-04']);
  });

  it('prefers the verified holiday notice', () => {
    const holidays = [{ closed_from: '2026-12-24', reopens_on: '2027-01-11' }];
    expect(keys(nextClosure({ today, overrides: closed, holidays }))).toEqual(['2026-12-24', '2027-01-11']);
  });

  it('ignores a holiday that has already reopened', () => {
    const holidays = [{ closed_from: '2026-12-01', reopens_on: '2026-12-23' }];
    expect(nextClosure({ today, overrides: {}, holidays })).toBeNull();
  });

  it('says nothing about closures too far off, or with no reopening day to promise', () => {
    expect(nextClosure({ today, overrides: { '2027-03-01': false }, holidays: [] })).toBeNull();
    const forever = {};
    for (let i = 0; i < 120; i += 1) forever[toDateKey(new Date(2026, 11, 28 + i))] = false;
    expect(nextClosure({ today, overrides: forever, holidays: [] })).toBeNull();
  });
});

describe('firstWeekToShow', () => {
  const today = new Date(2026, 8, 9); // Wed 9 Sep 2026
  const closedFor = (days) => Object.fromEntries(
    Array.from({ length: days }, (_, i) => [toDateKey(new Date(2026, 8, 9 + i)), false]),
  );
  const first = (overrides) => toDateKey(firstWeekToShow({ today, weeks: 5, range: 180, overrides }));

  it('is this week normally', () => {
    expect(first({})).toBe('2026-09-07');
    expect(first(closedFor(14))).toBe('2026-09-07');
  });

  it('is the reopening week when every day on show would be closed', () => {
    expect(first(closedFor(40))).toBe('2026-10-19');
  });

  it('stays on this week when the diary has no opening at all', () => {
    expect(first(closedFor(200))).toBe('2026-09-07');
  });
});
