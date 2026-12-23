import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

describe('useOpenDays', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.doUnmock('../lib/supabaseClient');
  });

  it('reports unavailable when no Supabase client is configured', async () => {
    vi.doMock('../lib/supabaseClient', () => ({ supabase: null }));
    const { useOpenDays } = await import('./useOpenDays');
    const { result } = renderHook(() => useOpenDays());
    await waitFor(() => expect(result.current).toBeNull());
  });

  it('builds overrides and fully booked days from the RPC rows once resolved', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: [
        { setting_date: '2026-08-06', is_open: true, is_fully_booked: true },
        { setting_date: '2026-08-05', is_open: false },
      ],
      error: null,
    });
    vi.doMock('../lib/supabaseClient', () => ({ supabase: { rpc } }));
    const { useOpenDays } = await import('./useOpenDays');
    const { result } = renderHook(() => useOpenDays());

    expect(result.current).toBeUndefined();
    await waitFor(() =>
      expect(result.current).toEqual({
        overrides: { '2026-08-06': true, '2026-08-05': false },
        fullDays: new Set(['2026-08-06']),
      }),
    );
    expect(rpc).toHaveBeenCalledWith('get_public_open_days');
  });

  it('confirms normal hours for a successful empty response', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: [], error: null });
    vi.doMock('../lib/supabaseClient', () => ({ supabase: { rpc } }));
    const { useOpenDays } = await import('./useOpenDays');
    const { result } = renderHook(() => useOpenDays());
    await waitFor(() => expect(result.current).toEqual({ overrides: {}, fullDays: new Set() }));
  });

  it('reports unavailable when the RPC returns an error', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: 'boom' } });
    vi.doMock('../lib/supabaseClient', () => ({ supabase: { rpc } }));
    const { useOpenDays } = await import('./useOpenDays');
    const { result } = renderHook(() => useOpenDays());

    await waitFor(() => expect(result.current).toBeNull());
  });

  it('reports unavailable when the RPC call throws', async () => {
    const rpc = vi.fn().mockRejectedValue(new Error('network down'));
    vi.doMock('../lib/supabaseClient', () => ({ supabase: { rpc } }));
    const { useOpenDays } = await import('./useOpenDays');
    const { result } = renderHook(() => useOpenDays());

    await waitFor(() => expect(result.current).toBeNull());
  });
});
