import React from 'react';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('../hooks/useHolidayNotices', () => ({ useHolidayNotices: () => [] }));

it('withholds opening claims until the calendar overrides arrive', async () => {
    const request = Promise.withResolvers();
    vi.doMock('../lib/supabaseClient', () => ({ supabase: { rpc: () => request.promise } }));
    const { default: OpenDaysCalendar } = await import('./OpenDaysCalendar');
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
        vi.setSystemTime(new Date(2026, 11, 20, 12));
        render(<OpenDaysCalendar />);
        expect(screen.getByRole('status')).toHaveTextContent('Checking opening days');
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);

        request.resolve({ data: [
            { setting_date: '2026-12-22', is_open: true, is_fully_booked: true },
            { setting_date: '2026-12-23', is_open: false },
            { setting_date: '2026-12-24', is_open: true },
        ] });
        expect(await screen.findByRole('listitem', {
            name: 'Wednesday 23 December: Closed for a holiday',
        })).toBeVisible();
        expect(screen.getByTitle('Tuesday 22 December: Fully booked')).toBeVisible();
        expect(screen.getByText('We’re closed on Wednesday 23 December and reopen on Thursday 24 December.')).toBeVisible();
        expect(screen.getByTitle('Monday 21 December: Open')).toBeVisible();
        expect(screen.getByTitle('Thursday 24 December: Extra opening')).toBeVisible();

        // Each day says its state in a word, and open, full and closed never share a colour.
        const day = (title) => screen.getByTitle(title);
        expect(day('Monday 21 December: Open')).toHaveTextContent('Mon21Open');
        expect(day('Tuesday 22 December: Fully booked')).toHaveTextContent('Tue22Full');
        expect(day('Wednesday 23 December: Closed for a holiday')).toHaveTextContent('Wed23Holiday');
        expect(day('Thursday 24 December: Extra opening')).toHaveTextContent('Thu24Open');
        expect(day('Friday 25 December: Closed')).toHaveTextContent('Fri25Closed');
        const colours = ['Monday 21 December: Open', 'Tuesday 22 December: Fully booked', 'Friday 25 December: Closed']
            .map((title) => day(title).style.backgroundColor);
        expect(new Set(colours).size).toBe(3);
    } finally {
        vi.useRealTimers();
        vi.doUnmock('../lib/supabaseClient');
    }
});
