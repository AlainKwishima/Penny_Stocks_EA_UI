'use client';

import { useState, useEffect, useCallback } from 'react';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import type { TickerData } from '@/components/psaa/ui/TickerRow';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface WatchlistItem extends TickerData {
    addedAt: string;
    priceAtAdd: number;
    scoreAtAdd: number;
    note: string;
    alertThreshold: number | null;
    listId: string;
}

export interface WatchlistList {
    id: string;
    name: string;
    items: WatchlistItem[];
}

const STORAGE_KEY = 'psaa-watchlist';

/* ------------------------------------------------------------------ */
/*  Default data                                                       */
/* ------------------------------------------------------------------ */
function makeItem(t: TickerData, listId: string, daysAgo: number): WatchlistItem {
    const priceAtAdd = +(t.price * (0.85 + Math.random() * 0.25)).toFixed(3);
    const scoreAtAdd = Math.max(20, t.compositeScore - Math.floor(Math.random() * 20));
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return {
        ...t,
        addedAt: d.toISOString(),
        priceAtAdd,
        scoreAtAdd,
        note: '',
        alertThreshold: null,
        listId,
    };
}

function createDefaults(): WatchlistList[] {
    const mainItems = MOCK_TICKERS.slice(0, 10).map((t, i) => makeItem(t, 'main', i + 1));
    const preItems = MOCK_TICKERS.slice(18, 21).map((t, i) => makeItem(t, 'premarket', i));
    return [
        { id: 'main', name: 'Main Watchlist', items: mainItems },
        { id: 'premarket', name: 'Pre-Market', items: preItems },
    ];
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */
export function useWatchlist() {
    const [lists, setLists] = useState<WatchlistList[]>(() => {
        if (typeof window === 'undefined') return createDefaults();
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : createDefaults();
        } catch {
            return createDefaults();
        }
    });
    const [activeListId, setActiveListId] = useState(lists[0]?.id ?? 'main');

    // Persist
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
    }, [lists]);

    const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];

    const updateNote = useCallback((symbol: string, note: string) => {
        setLists((prev) =>
            prev.map((l) => ({
                ...l,
                items: l.items.map((it) => (it.symbol === symbol && l.id === activeListId ? { ...it, note: note.slice(0, 200) } : it)),
            }))
        );
    }, [activeListId]);

    const setAlert = useCallback((symbol: string, threshold: number | null) => {
        setLists((prev) =>
            prev.map((l) => ({
                ...l,
                items: l.items.map((it) => (it.symbol === symbol && l.id === activeListId ? { ...it, alertThreshold: threshold } : it)),
            }))
        );
    }, [activeListId]);

    const removeItem = useCallback((symbol: string) => {
        setLists((prev) =>
            prev.map((l) =>
                l.id === activeListId ? { ...l, items: l.items.filter((it) => it.symbol !== symbol) } : l
            )
        );
    }, [activeListId]);

    const addItem = useCallback((item: WatchlistItem) => {
        setLists((prev) =>
            prev.map((l) =>
                l.id === activeListId ? { ...l, items: [item, ...l.items] } : l
            )
        );
    }, [activeListId]);

    const createList = useCallback((name: string) => {
        const id = `list-${Date.now()}`;
        setLists((prev) => [...prev, { id, name, items: [] }]);
        setActiveListId(id);
    }, []);

    const reorderItems = useCallback((fromIndex: number, toIndex: number) => {
        setLists((prev) =>
            prev.map((l) => {
                if (l.id !== activeListId) return l;
                const items = [...l.items];
                const [moved] = items.splice(fromIndex, 1);
                items.splice(toIndex, 0, moved);
                return { ...l, items };
            })
        );
    }, [activeListId]);

    return {
        lists,
        activeList,
        activeListId,
        setActiveListId,
        updateNote,
        setAlert,
        removeItem,
        addItem,
        createList,
        reorderItems,
    };
}
