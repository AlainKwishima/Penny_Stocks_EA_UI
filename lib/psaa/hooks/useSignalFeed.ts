'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import type { TickerData } from '@/components/psaa/ui/TickerRow';
import { fetchSignals } from '@/lib/psaa/api/client';
import { useEffect } from 'react';

/* ------------------------------------------------------------------ */
/*  Filter State                                                       */
/* ------------------------------------------------------------------ */
export interface FilterState {
    minScore: 0 | 55 | 70 | 85;
    minVolume: 0 | 500000 | 1000000 | 5000000;
    floatCategory: 'any' | 'nano' | 'micro' | 'small';
    catalystType: 'any' | '8k' | 'contract' | 'fda';
    /**
     * Pump filter defaults to 0.50 — hides high-risk signals by default.
     * Safety feature.
     */
    maxPumpProbability: 0.25 | 0.50 | 0.75 | 1.0;
    sortField: 'score' | 'time' | 'volume' | 'volumeRatio' | 'sentiment' | 'pumpRisk';
    sortDirection: 'asc' | 'desc';
    density: 'compact' | 'standard';
}

export const DEFAULT_FILTERS: FilterState = {
    minScore: 0,
    minVolume: 0,
    floatCategory: 'any',
    catalystType: 'any',
    maxPumpProbability: 0.50,
    sortField: 'score',
    sortDirection: 'desc',
    density: 'standard',
};

export interface SignalItem extends TickerData {
    isNew?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */
export function useSignalFeed() {
    const [allSignals, setAllSignals] = useState<SignalItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterState, setFilterState] = useState<FilterState>({ ...DEFAULT_FILTERS });
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const setFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
        setFilterState((prev) => ({ ...prev, [key]: value }));
    }, []);

    const fetchAllSignals = useCallback(async () => {
        try {
            const data = await fetchSignals({
                minScore: filterState.minScore,
                maxPump: filterState.maxPumpProbability,
                limit: 20,
            });
            setAllSignals(data as SignalItem[]);
        } catch (e) {
            console.error('Failed to fetch signals', e);
        } finally {
            setIsLoading(false);
        }
    }, [filterState.minScore, filterState.maxPumpProbability]);

    useEffect(() => {
        fetchAllSignals();
        const interval = setInterval(fetchAllSignals, 60000); // 60s
        return () => clearInterval(interval);
    }, [fetchAllSignals]);

    const resetFilters = useCallback(() => {
        setFilterState({ ...DEFAULT_FILTERS });
    }, []);

    /* ---- Apply filters + sort ---- */
    const signals = useMemo(() => {
        let list = [...allSignals];

        // Score filter
        if (filterState.minScore > 0) {
            list = list.filter((s) => s.compositeScore >= filterState.minScore);
        }

        // Volume filter
        if (filterState.minVolume > 0) {
            list = list.filter((s) => s.volume >= filterState.minVolume);
        }

        // Float filter
        if (filterState.floatCategory !== 'any') {
            list = list.filter((s) => {
                if (!s.float) return filterState.floatCategory === 'any';
                if (filterState.floatCategory === 'nano') return s.float < 10_000_000;
                if (filterState.floatCategory === 'micro') return s.float < 50_000_000;
                return s.float < 200_000_000;
            });
        }

        // Catalyst filter
        if (filterState.catalystType !== 'any') {
            list = list.filter((s) => s.catalystType === filterState.catalystType);
        }

        // Pump probability filter (safety default)
        if (filterState.maxPumpProbability < 1.0) {
            list = list.filter((s) => (s.pumpProbability ?? 0) <= filterState.maxPumpProbability);
        }

        // Sort
        const dir = filterState.sortDirection === 'asc' ? 1 : -1;
        list.sort((a, b) => {
            let va = 0, vb = 0;
            switch (filterState.sortField) {
                case 'score': va = a.compositeScore; vb = b.compositeScore; break;
                case 'time': va = 0; vb = 0; break; // mock: no timestamp
                case 'volume': va = a.volume; vb = b.volume; break;
                case 'volumeRatio': va = a.volumeRatio; vb = b.volumeRatio; break;
                case 'sentiment': va = a.sentiment ?? 0; vb = b.sentiment ?? 0; break;
                case 'pumpRisk': va = a.pumpProbability ?? 0; vb = b.pumpProbability ?? 0; break;
            }
            return (va - vb) * dir;
        });

        return list;
    }, [allSignals, filterState]);

    /* ---- Counts ---- */
    const totalCount = allSignals.length;
    const buyPlusCount = allSignals.filter((s) =>
        s.signalLevel === 'STRONG_BUY' || s.signalLevel === 'BUY'
    ).length;
    const watchlistCount = allSignals.filter((s) =>
        s.signalLevel === 'WATCHLIST'
    ).length;

    /* ---- Add signal (prepend, mark isNew) ---- */
    const addSignal = useCallback((ticker: SignalItem) => {
        const newItem: SignalItem = { ...ticker, isNew: true };
        setAllSignals((prev) => [newItem, ...prev]);

        // Reset isNew after 2000ms
        setTimeout(() => {
            setAllSignals((prev) =>
                prev.map((s) => (s === newItem ? { ...s, isNew: false } : s))
            );
        }, 2000);
    }, []);

    const isNonDefault =
        filterState.minScore !== 0 ||
        filterState.minVolume !== 0 ||
        filterState.floatCategory !== 'any' ||
        filterState.catalystType !== 'any' ||
        filterState.maxPumpProbability !== 0.50 ||
        filterState.sortField !== 'score' ||
        filterState.sortDirection !== 'desc';

    return {
        signals,
        totalCount,
        buyPlusCount,
        watchlistCount,
        isLoading,
        filterState,
        setFilter,
        resetFilters,
        addSignal,
        isNonDefault,
        reload: () => setAllSignals(MOCK_TICKERS.map((t) => ({ ...t }))),
    };
}
