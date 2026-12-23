import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { buildFullDays, buildOverridesMap } from '../utils/openDays';

// Module-level cache, same reasoning as useSalonFacts: one request per page
// session shared across every component that asks.
// undefined while loading, null when unavailable, else { overrides, fullDays }.
let cachedDays;
let fetchPromise = null;

function fetchOpenDays() {
    if (!supabase) return Promise.resolve(null);
    if (!fetchPromise) {
        fetchPromise = supabase
            .rpc('get_public_open_days')
            .then(({ data, error }) => (error || !Array.isArray(data)
                ? null
                : { overrides: buildOverridesMap(data), fullDays: buildFullDays(data) }))
            .catch(() => null);
    }
    return fetchPromise;
}

export function useOpenDays() {
    const [days, setDays] = useState(cachedDays);

    useEffect(() => {
        let cancelled = false;
        fetchOpenDays().then((result) => {
            if (cancelled) return;
            if (result) cachedDays = result;
            else fetchPromise = null;
            setDays(result);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    return days;
}

export default useOpenDays;
