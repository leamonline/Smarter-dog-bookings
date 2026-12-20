import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { buildOverridesMap } from '../utils/openDays';

// Module-level cache, same reasoning as useSalonFacts: one request per page
// session shared across every component that asks.
// undefined while loading, null when unavailable, {} for confirmed normal hours.
let cachedOverrides;
let fetchPromise = null;

function fetchOpenDays() {
    if (!supabase) return Promise.resolve(null);
    if (!fetchPromise) {
        fetchPromise = supabase
            .rpc('get_public_open_days')
            .then(({ data, error }) => (error || !Array.isArray(data) ? null : buildOverridesMap(data)))
            .catch(() => null);
    }
    return fetchPromise;
}

export function useOpenDays() {
    const [overrides, setOverrides] = useState(cachedOverrides);

    useEffect(() => {
        let cancelled = false;
        fetchOpenDays().then((result) => {
            if (cancelled) return;
            if (result) cachedOverrides = result;
            else fetchPromise = null;
            setOverrides(result);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    return overrides;
}

export default useOpenDays;
