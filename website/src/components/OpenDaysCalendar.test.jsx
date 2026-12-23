import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../hooks/useHolidayNotices', () => ({ useHolidayNotices: () => [] }));

const ROWS = [
    { setting_date: '2026-12-21', is_open: true, is_fully_booked: true },
    { setting_date: '2026-12-23', is_open: false },
    { setting_date: '2026-12-24', is_open: true },
];

describe('OpenDaysCalendar', () => {
    let request;
    let onBookClick;

    beforeEach(async () => {
        vi.resetModules();
        request = Promise.withResolvers();
        vi.doMock('../lib/supabaseClient', () => ({
            supabase: {
                rpc: (name) => {
                    const answer = name === 'get_public_open_days' ? request.promise : Promise.resolve({ data: null });
                    return Object.assign(answer, { maybeSingle: async () => ({ data: null }) });
                },
            },
        }));
        const { default: OpenDaysCalendar } = await import('./OpenDaysCalendar');
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 20, 12)); // Sunday
        onBookClick = vi.fn();
        render(<OpenDaysCalendar onBookClick={onBookClick} />);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.doUnmock('../lib/supabaseClient');
    });

    const day = (name) => screen.getByRole('button', { name });

    it('makes no claim about any day until the diary answers', async () => {
        expect(screen.getByRole('status')).toHaveTextContent('Checking opening days');
        expect(screen.queryByRole('grid')).toBeNull();

        request.resolve({ data: ROWS });
        expect(await screen.findByRole('grid', { name: 'Opening days' })).toBeVisible();
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('says so when the diary cannot be read', async () => {
        request.resolve({ data: null, error: { message: 'offline' } });
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Opening days are currently unavailable'));
        expect(screen.queryByRole('grid')).toBeNull();
    });

    it('names every state in words, not by colour alone', async () => {
        request.resolve({ data: ROWS });
        await screen.findByRole('grid');
        expect(day('Monday 21 December: Fully booked')).toBeVisible();
        expect(day('Tuesday 22 December: Open')).toBeVisible();
        expect(day('Wednesday 23 December: Closed for a holiday')).toBeVisible();
        expect(day('Thursday 24 December: Extra opening')).toBeVisible();
        expect(day('Friday 25 December: Closed')).toBeVisible();
        expect(screen.getByText('We’re closed on Wednesday 23 December and reopen on Thursday 24 December.')).toBeVisible();
    });

    it('starts on the next day with space and offers to book it', async () => {
        request.resolve({ data: ROWS });
        await screen.findByRole('grid');
        expect(day('Tuesday 22 December: Open').closest('td')).toHaveAttribute('aria-selected', 'true');
        fireEvent.click(day('Book your visit'));
        expect(onBookClick).toHaveBeenCalledWith('Opening Calendar');
    });

    it('sends you from a full day to the next one with space', async () => {
        request.resolve({ data: ROWS });
        await screen.findByRole('grid');
        fireEvent.click(day('Monday 21 December: Fully booked'));
        expect(screen.queryByRole('button', { name: 'Book your visit' })).toBeNull();
        fireEvent.click(day('Next space: Tuesday 22 December'));
        expect(day('Book your visit')).toBeVisible();
    });

    it('is one tab stop, moved by the arrow keys, across pages and never before today', async () => {
        request.resolve({ data: ROWS });
        const grid = await screen.findByRole('grid');
        const stops = () => [...grid.querySelectorAll('[tabindex="0"]')].map((el) => el.dataset.day);
        expect(stops()).toEqual(['2026-12-22']);

        fireEvent.keyDown(day('Tuesday 22 December: Open'), { key: 'ArrowRight' });
        expect(stops()).toEqual(['2026-12-23']);
        await waitFor(() => expect(day('Wednesday 23 December: Closed for a holiday')).toHaveFocus());

        fireEvent.keyDown(document.activeElement, { key: 'ArrowUp' });
        expect(stops()).toEqual(['2026-12-23']);

        for (const expected of ['2026-12-30', '2027-01-06', '2027-01-13', '2027-01-20']) {
            fireEvent.keyDown(document.activeElement, { key: 'ArrowDown' });
            await waitFor(() => expect(document.activeElement.dataset.day).toBe(expected));
        }
    });

    it('pages through the published diary and stops at both ends', async () => {
        request.resolve({ data: ROWS });
        await screen.findByRole('grid');
        expect(day('Earlier weeks')).toBeDisabled();
        for (let i = 0; i < 10 && !day('Later weeks').disabled; i += 1) fireEvent.click(day('Later weeks'));
        expect(day('Later weeks')).toBeDisabled();
        // 180 days after 20 December 2026.
        const shown = [...document.querySelectorAll('[data-day]')].map((el) => el.dataset.day);
        expect(shown.at(-1)).toBe('2027-06-18');
        expect(day('Earlier weeks')).toBeEnabled();
    });
});
