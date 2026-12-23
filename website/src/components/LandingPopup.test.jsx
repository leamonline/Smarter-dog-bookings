import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('../lib/supabaseClient', () => ({ supabase: { rpc } }));

const christmas = {
    id: 'christmas',
    notice_from: '2026-12-14',
    closed_from: '2026-12-23',
    reopens_on: '2027-01-04',
};

describe('automatic bank-holiday popup', () => {
    let LandingPopup;

    beforeEach(async () => {
        // useOpenDays keeps the diary for the life of the page, so load it afresh.
        vi.resetModules();
        ({ default: LandingPopup } = await import('./LandingPopup'));
        vi.useFakeTimers();
        rpc.mockReset();
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ 'england-and-wales': { events: [{ date: '2026-12-28' }] } }),
        }));
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function answer({ notices = [], days = [] }) {
        rpc.mockImplementation(async (name) => ({ data: name === 'get_public_open_days' ? days : notices, error: null }));
    }

    async function waitForPopupDelay() {
        await act(async () => {}); // Let the verification response mount the popup before advancing its timer.
        await act(async () => { await vi.advanceTimersByTimeAsync(1600); });
    }

    it.each(['2026-12-21', '2026-12-28'])('keeps the popup hidden on %s while a verified Christmas notice applies', async (date) => {
        vi.setSystemTime(new Date(date + 'T12:00:00Z'));
        answer({ notices: [christmas] });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('does not show a conflicting popup while verification is pending', async () => {
        vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
        let resolve;
        rpc.mockReturnValue(new Promise((done) => { resolve = done; }));
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.queryByRole('dialog')).toBeNull();
        await act(async () => resolve({ data: [christmas], error: null }));
        await waitForPopupDelay();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('stays quiet when scheduled notices cannot be verified', async () => {
        vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
        rpc.mockResolvedValue({ data: null, error: { message: 'offline' } });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    const agreeing = [
        { setting_date: '2026-12-28', is_open: false },
        { setting_date: '2026-12-31', is_open: true },
    ];

    it('shows the generic popup when the diary agrees with every day it names', async () => {
        vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
        answer({ days: agreeing });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.getByRole('dialog')).toBeTruthy();
    });

    it.each([
        ['Monday is open', agreeing.slice(1)],
        ['Tuesday is closed too', [...agreeing, { setting_date: '2026-12-29', is_open: false }]],
        ['there is no extra Thursday', agreeing.slice(0, 1)],
    ])('stays quiet when %s in the diary', async (_, days) => {
        vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
        answer({ days });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    // The diary lists today onwards, so the closed Monday drops out of it.
    it.each(['2026-12-29', '2026-12-30', '2026-12-31'])('still shows on %s, once the Monday has passed', async (date) => {
        vi.setSystemTime(new Date(date + 'T12:00:00Z'));
        answer({ days: agreeing.slice(1) });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.getByRole('dialog')).toBeTruthy();
    });

    it('stays quiet after the Monday when there is no extra Thursday', async () => {
        vi.setSystemTime(new Date('2026-12-29T12:00:00Z'));
        answer({ days: [] });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
