import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LandingPopup from './LandingPopup';

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('../lib/supabaseClient', () => ({ supabase: { rpc } }));

const christmas = {
    id: 'christmas',
    notice_from: '2026-12-14',
    closed_from: '2026-12-23',
    reopens_on: '2027-01-04',
};

describe('automatic bank-holiday popup', () => {
    beforeEach(() => {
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

    async function waitForPopupDelay() {
        await act(async () => {}); // Let the verification response mount the popup before advancing its timer.
        await act(async () => { await vi.advanceTimersByTimeAsync(1600); });
    }

    it.each(['2026-12-21', '2026-12-28'])('keeps the popup hidden on %s while a verified Christmas notice applies', async (date) => {
        vi.setSystemTime(new Date(date + 'T12:00:00Z'));
        rpc.mockResolvedValue({ data: [christmas], error: null });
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

    it('still shows the generic popup when there is no verified closure', async () => {
        vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
        rpc.mockResolvedValue({ data: [], error: null });
        render(<LandingPopup />);
        await waitForPopupDelay();
        expect(screen.getByRole('dialog')).toBeTruthy();
    });
});
