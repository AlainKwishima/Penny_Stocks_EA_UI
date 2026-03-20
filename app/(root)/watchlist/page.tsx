'use client';

import { useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { SignalBadge, PriceCell, PumpBar, Sparkline, EmptyState } from '@/components/psaa/ui';
import { useWatchlist, type WatchlistItem } from '@/lib/psaa/hooks/useWatchlist';
import { SIGNAL_STYLES } from '@/lib/psaa/tokens';

/* ================================================================== */
/*  WatchlistSelector                                                  */
/* ================================================================== */
function WatchlistSelector({
    lists,
    activeId,
    onSelect,
    onCreate,
}: {
    lists: { id: string; name: string; items: WatchlistItem[] }[];
    activeId: string;
    onSelect: (id: string) => void;
    onCreate: (name: string) => void;
}) {
    const [creating, setCreating] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleCreate = () => {
        const val = inputRef.current?.value.trim();
        if (val) { onCreate(val); }
        setCreating(false);
    };

    return (
        <div className="flex items-center gap-1 border-b border-border px-6 py-2">
            {lists.map((l) => (
                <button
                    key={l.id}
                    onClick={() => onSelect(l.id)}
                    className={`px-4 py-2 rounded-t text-sm font-semibold cursor-pointer transition-colors ${activeId === l.id ? 'bg-gold text-bg-dark' : 'bg-bg-elevated text-text-muted hover:text-text-primary'
                        }`}
                >
                    {l.name} <span className="text-xs opacity-70">({l.items.length})</span>
                </button>
            ))}
            {creating ? (
                <input
                    ref={inputRef}
                    autoFocus
                    placeholder="List name..."
                    className="bg-bg-surface border border-gold text-text-primary text-sm px-3 py-1.5 rounded w-36 focus:outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    onBlur={handleCreate}
                />
            ) : (
                <button
                    onClick={() => setCreating(true)}
                    className="px-3 py-2 text-sm text-text-muted hover:text-gold cursor-pointer"
                >
                    + New List
                </button>
            )}
        </div>
    );
}

/* ================================================================== */
/*  WatchlistRow                                                       */
/* ================================================================== */
function formatDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function WatchlistRow({
    item,
    index,
    onUpdateNote,
    onSetAlert,
    onRemove,
    onDragStart,
    onDragOver,
    onDrop,
}: {
    item: WatchlistItem;
    index: number;
    onUpdateNote: (note: string) => void;
    onSetAlert: (threshold: number | null) => void;
    onRemove: () => void;
    onDragStart: (i: number) => void;
    onDragOver: (e: React.DragEvent, i: number) => void;
    onDrop: (i: number) => void;
}) {
    const router = useRouter();
    const [editingNote, setEditingNote] = useState(false);
    const [noteVal, setNoteVal] = useState(item.note);
    const [showAlert, setShowAlert] = useState(false);
    const [alertVal, setAlertVal] = useState(item.alertThreshold?.toString() ?? '');
    const signalStyle = SIGNAL_STYLES[item.signalLevel];

    const sinceAdd = item.priceAtAdd > 0 ? ((item.price - item.priceAtAdd) / item.priceAtAdd) * 100 : 0;
    const scoreDelta = item.compositeScore - item.scoreAtAdd;

    return (
        <div
            className="group flex items-center gap-0 h-14 border-b border-border bg-transparent hover:bg-bg-elevated transition-colors"
            draggable
            role="row"
            tabIndex={0}
            aria-label={`Watchlist row for ${item.symbol}, ${item.companyName}`}
            onDragStart={() => onDragStart(index)}
            onDragOver={(e) => onDragOver(e, index)}
            onDrop={() => onDrop(index)}
        >
            {/* Drag handle */}
            <div className="w-[30px] shrink-0 text-center text-text-muted opacity-0 group-hover:opacity-100 cursor-grab">⠿</div>

            {/* Signal */}
            <div className="w-[90px] px-1 shrink-0"><SignalBadge level={item.signalLevel} size="sm" /></div>

            {/* Ticker */}
            <div
                className="w-[70px] shrink-0 font-display text-sm font-bold text-gold truncate px-1 cursor-pointer hover:underline"
                onClick={() => router.push(`/stocks/${item.symbol}`)}
                tabIndex={0}
                role="link"
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/stocks/${item.symbol}`);
                    }
                }}
            >
                {item.symbol}
            </div>

            {/* Company */}
            <div className="w-[130px] shrink-0 text-text-muted text-sm truncate px-1 hidden md:block">{item.companyName}</div>

            {/* Price */}
            <div className="w-[70px] shrink-0 px-1"><PriceCell value={item.price} prevValue={item.prevPrice} /></div>

            {/* Change % */}
            <div className="w-[65px] shrink-0 tabular text-sm px-1" style={{ color: item.changePercent >= 0 ? '#00C875' : '#FF4D4D' }}>
                <span aria-hidden="true">{item.changePercent >= 0 ? '▲' : '▼'}</span>
                <span className="sr-only">{item.changePercent >= 0 ? 'Up ' : 'Down '}</span>
                {' '}{Math.abs(item.changePercent).toFixed(1)}%
            </div>

            {/* Score */}
            <div className="w-[45px] shrink-0 tabular text-sm font-bold px-1 text-center" style={{ color: signalStyle.text }}>
                {item.compositeScore}
            </div>

            {/* Sparkline */}
            <div className="w-[55px] shrink-0 px-1">
                {item.sparklineData ? <Sparkline data={item.sparklineData} width={50} height={20} /> : <span className="text-text-faint text-xs">—</span>}
            </div>

            {/* Added */}
            <div className="w-[65px] shrink-0 text-sm text-text-muted px-1 hidden lg:block">{formatDate(item.addedAt)}</div>

            {/* Price Then */}
            <div className="w-[70px] shrink-0 tabular text-sm text-text-muted px-1 hidden md:block">${item.priceAtAdd.toFixed(2)}</div>

            {/* Since Add */}
            <div className="w-[65px] shrink-0 tabular text-sm px-1 hidden md:block" style={{ color: sinceAdd >= 0 ? '#00C875' : '#FF4D4D' }}>
                {sinceAdd >= 0 ? '+' : ''}{sinceAdd.toFixed(1)}%
            </div>

            {/* Score Δ */}
            <div className="w-[75px] shrink-0 tabular text-sm px-1 hidden lg:block" style={{ color: scoreDelta >= 0 ? '#00C875' : '#FF4D4D' }}>
                {item.scoreAtAdd}→{item.compositeScore}{' '}
                <span aria-hidden="true">{scoreDelta >= 0 ? '▲' : '▽'}</span>
                <span className="sr-only">{scoreDelta >= 0 ? 'Increased' : 'Decreased'}</span>
            </div>

            {/* Note */}
            <div className="w-[160px] shrink-0 px-1 hidden lg:block">
                {editingNote ? (
                    <div>
                        <textarea
                            value={noteVal}
                            onChange={(e) => setNoteVal(e.target.value.slice(0, 200))}
                            onBlur={() => { onUpdateNote(noteVal); setEditingNote(false); }}
                            autoFocus
                            className="w-full bg-bg-surface border border-gold text-text-primary text-xs p-1 rounded resize-none h-12 focus:outline-none"
                        />
                        <span className="text-[10px] text-text-faint">{noteVal.length}/200</span>
                    </div>
                ) : (
                    <span
                        onClick={() => setEditingNote(true)}
                        className="text-text-muted italic text-xs cursor-pointer hover:text-text-primary truncate block"
                        title={item.note || 'Click to add note'}
                    >
                        {item.note ? item.note.slice(0, 30) + (item.note.length > 30 ? '…' : '') : '+ note'}
                    </span>
                )}
            </div>

            {/* Alert */}
            <div className="w-[60px] shrink-0 px-1 relative">
                <button
                    onClick={() => setShowAlert(!showAlert)}
                    className="text-xs cursor-pointer hover:text-gold"
                    aria-label={`Set alert for ${item.symbol}`}
                >
                    {item.alertThreshold ? <span className="text-gold">⏸ {item.alertThreshold}</span> : <span className="text-text-faint">⏸</span>}
                </button>
                {showAlert && (
                    <div className="absolute top-8 right-0 z-20 bg-bg-surface border border-border rounded-lg p-3 shadow-card w-48">
                        <div className="text-xs text-text-muted mb-2">Alert at score ≥</div>
                        <input
                            type="number"
                            value={alertVal}
                            onChange={(e) => setAlertVal(e.target.value)}
                            className="w-full bg-bg-dark border border-border text-text-primary text-sm px-2 py-1 rounded mb-2 focus:border-gold focus:outline-none"
                            min={0} max={100}
                        />
                        <div className="flex gap-2">
                            <button onClick={() => { onSetAlert(Number(alertVal) || null); setShowAlert(false); }} className="text-xs bg-gold text-bg-dark px-2 py-1 rounded cursor-pointer font-semibold">Set</button>
                            <button onClick={() => { onSetAlert(null); setAlertVal(''); setShowAlert(false); }} className="text-xs text-text-muted hover:text-negative cursor-pointer">Clear</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Remove */}
            <div className="w-[30px] shrink-0 opacity-0 group-hover:opacity-100">
                <button
                    onClick={onRemove}
                    className="text-text-faint hover:text-negative text-sm cursor-pointer"
                    title="Remove"
                    aria-label={`Remove ${item.symbol} from watchlist`}
                >
                    ✕
                </button>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  Toolbar                                                            */
/* ================================================================== */
function Toolbar({
    sort,
    setSort,
    search,
    setSearch,
}: {
    sort: 'score' | 'added';
    setSort: (s: 'score' | 'added') => void;
    search: string;
    setSearch: (s: string) => void;
}) {
    return (
        <div className="flex items-center gap-3 px-6 py-2 border-b border-border bg-bg-elevated text-sm">
            <button
                onClick={() => setSort('score')}
                className={`px-3 py-1 rounded cursor-pointer ${sort === 'score' ? 'bg-gold text-bg-dark font-semibold' : 'text-text-muted hover:text-text-primary'}`}
            >
                Sort: Score ▼
            </button>
            <button
                onClick={() => setSort('added')}
                className={`px-3 py-1 rounded cursor-pointer ${sort === 'added' ? 'bg-gold text-bg-dark font-semibold' : 'text-text-muted hover:text-text-primary'}`}
            >
                Sort: Added Date
            </button>
            <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticker..."
                className="ml-auto bg-bg-surface border border-border text-text-primary text-sm px-3 py-1.5 rounded w-48 focus:border-gold focus:outline-none"
            />
        </div>
    );
}

/* ================================================================== */
/*  Column Headers                                                     */
/* ================================================================== */
const HEADERS = [
    { label: '', w: 'w-[30px]' },
    { label: 'Signal', w: 'w-[90px]' },
    { label: 'Ticker', w: 'w-[70px]' },
    { label: 'Company', w: 'w-[130px] hidden md:block' },
    { label: 'Price', w: 'w-[70px]' },
    { label: 'Chg%', w: 'w-[65px]' },
    { label: 'Score', w: 'w-[45px]' },
    { label: 'Trend', w: 'w-[55px]' },
    { label: 'Added', w: 'w-[65px] hidden lg:block' },
    { label: 'Then', w: 'w-[70px] hidden md:block' },
    { label: 'Since', w: 'w-[65px] hidden md:block' },
    { label: 'Score Δ', w: 'w-[75px] hidden lg:block' },
    { label: 'Note', w: 'w-[160px] hidden lg:block' },
    { label: 'Alert', w: 'w-[60px]' },
    { label: '', w: 'w-[30px]' },
];

/* ================================================================== */
/*  Page                                                               */
/* ================================================================== */
export default function WatchlistPage() {
    const wl = useWatchlist();
    const [sort, setSort] = useState<'score' | 'added'>('score');
    const [search, setSearch] = useState('');
    const [dragFrom, setDragFrom] = useState<number | null>(null);

    const items = useMemo(() => {
        let list = [...(wl.activeList?.items ?? [])];
        if (search) list = list.filter((i) => i.symbol.toLowerCase().includes(search.toLowerCase()));
        if (sort === 'score') list.sort((a, b) => b.compositeScore - a.compositeScore);
        else list.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
        return list;
    }, [wl.activeList, sort, search]);

    const nearCapacity = (wl.activeList?.items.length ?? 0) >= 45;

    return (
        <div className="flex flex-col h-full">
            <LayoutA>
                <PageHeader title="WATCHLIST" subtitle={`${wl.activeList?.name ?? 'Watchlist'} — ${wl.activeList?.items.length ?? 0} items`} liveIndicator />
            </LayoutA>

            <WatchlistSelector
                lists={wl.lists}
                activeId={wl.activeListId}
                onSelect={wl.setActiveListId}
                onCreate={wl.createList}
            />

            {nearCapacity && (
                <div className="px-6 py-2 bg-warning/10 border-b border-warning text-warning text-sm font-semibold">
                    ⚠ Watchlist is near capacity ({wl.activeList?.items.length}/50)
                </div>
            )}

            <Toolbar sort={sort} setSort={setSort} search={search} setSearch={setSearch} />

            {/* Table block */}
            <div className="flex-1 overflow-x-auto overflow-y-auto">
                <div className="min-w-max h-full flex flex-col">
                    {/* Table header */}
                    <div className="flex items-center gap-0 h-8 border-b border-border text-[10px] uppercase tracking-wider text-text-faint font-semibold bg-bg-elevated sticky top-0 z-10">
                        {HEADERS.map((h, i) => (
                            <div key={i} className={`${h.w} shrink-0 px-1`}>{h.label}</div>
                        ))}
                    </div>

                    {/* Table body */}
                    <div className="flex-1">
                        {items.length === 0 ? (
                            <EmptyState
                                title={search ? 'No results found' : 'Watchlist is empty'}
                                description={search ? `No tickers matching "${search}" in this list.` : 'Start adding tickers from the signal feed to track them here.'}
                                action={
                                    search ? (
                                        <button onClick={() => setSearch('')} className="text-gold hover:underline text-sm cursor-pointer">Clear Search</button>
                                    ) : (
                                        <Link href="/signals" className="px-6 py-2 bg-gold text-bg-dark rounded font-bold hover:brightness-110 transition-all uppercase text-xs tracking-wider">
                                            Browse Signals
                                        </Link>
                                    )
                                }
                            />
                        ) : (
                            items.map((item, i) => (
                                <WatchlistRow
                                    key={item.symbol}
                                    item={item}
                                    index={i}
                                    onUpdateNote={(n) => wl.updateNote(item.symbol, n)}
                                    onSetAlert={(t) => wl.setAlert(item.symbol, t)}
                                    onRemove={() => wl.removeItem(item.symbol)}
                                    onDragStart={setDragFrom}
                                    onDragOver={(e, idx) => e.preventDefault()}
                                    onDrop={(toIdx) => {
                                        if (dragFrom !== null && dragFrom !== toIdx) wl.reorderItems(dragFrom, toIdx);
                                        setDragFrom(null);
                                    }}
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
