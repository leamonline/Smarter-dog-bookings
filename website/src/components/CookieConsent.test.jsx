import { createElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CookieConsent from './CookieConsent';
import { initializeAnalytics } from '../utils/analytics';

vi.mock('../utils/analytics', () => ({ initializeAnalytics: vi.fn() }));

describe('cookie preferences', () => {
    beforeEach(() => {
        localStorage.removeItem('cookieConsent');
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        localStorage.removeItem('cookieConsent');
    });

    it.each(['Accept', 'Decline'])('dismisses on %s without tracking when the browser rejects the save', (choice) => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Cookie preference storage unavailable', 'SecurityError');
        });
        const onError = vi.fn((event) => event.preventDefault());
        window.addEventListener('error', onError);
        try {
            render(<CookieConsent />);
            fireEvent.click(screen.getByRole('button', { name: choice }));

            expect(screen.queryByRole('region', { name: 'Cookie preferences' })).toBeNull();
            expect(onError).not.toHaveBeenCalled();
            expect(initializeAnalytics).not.toHaveBeenCalled();
            expect(localStorage.getItem('cookieConsent')).toBeNull();
        } finally {
            window.removeEventListener('error', onError);
        }
    });

    it.each(['true', 'false'])('removes the prerendered banner after loading stored consent %s', async (stored) => {
        const readWithoutStorage = vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
        const element = createElement(CookieConsent);
        const container = document.createElement('div');
        container.innerHTML = renderToString(element);
        readWithoutStorage.mockRestore();
        localStorage.setItem('cookieConsent', stored);
        document.body.append(container);
        let root;
        try {
            await act(async () => { root = hydrateRoot(container, element); });
            expect(screen.queryByRole('region', { name: 'Cookie preferences' })).toBeNull();
            expect(initializeAnalytics).toHaveBeenCalledTimes(stored === 'true' ? 1 : 0);
        } finally {
            await act(async () => root?.unmount());
            container.remove();
        }
    });

    it.each([
        ['Accept', 'true', 1],
        ['Decline', 'false', 0],
    ])('remembers %s when storage is available', (choice, stored, inits) => {
        const view = render(<CookieConsent />);
        fireEvent.click(screen.getByRole('button', { name: choice }));

        expect(screen.queryByRole('region', { name: 'Cookie preferences' })).toBeNull();
        expect(localStorage.getItem('cookieConsent')).toBe(stored);
        expect(initializeAnalytics).toHaveBeenCalledTimes(inits);

        view.unmount();
        render(<CookieConsent />);
        expect(screen.queryByRole('region', { name: 'Cookie preferences' })).toBeNull();
        expect(initializeAnalytics).toHaveBeenCalledTimes(inits * 2);
    });
});
