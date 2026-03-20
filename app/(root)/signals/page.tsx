'use client';

import { useRouter } from 'next/navigation';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { TickerRow, TableSkeleton, EmptyState } from '@/components/psaa/ui';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import {
    useSignalFeed,
    DEFAULT_FILTERS,
    type FilterState,
    type SignalItem,
} from '@/lib/psaa/hooks/useSignalFeed';

/* ================================================================== */
/*  FilterToolbar                                                      */
/* ================================================================== */
function FilterToolbar({
    filterState,
    setFilter,
    resetFilters,
    isNonDefault,
}: {
    filterState: FilterState;
    setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
    resetFilters: () => void;
    isNonDefault: boolean;
}) {
    const selectClass =
        'bg-bg-surface border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none cursor-pointer';

    const pumpNotDefault = filterState.maxPumpProbability !== 0.50;

    return (
        <div className="bg-bg-elevated border-b border-border px-6 py-3 flex flex-wrap items-center gap-3">
            {/* Score */}
            <label className="text-text-muted text-xs">Score:</label>
            <select
                className={selectClass}
                value={filterState.minScore}
                onChange={(e) => setFilter('minScore', Number(e.target.value) as FilterState['minScore'])}
            >
                <option value={0}>All</option>
                <option value={55}>Watchlist 55+</option>
                <option value={70}>Buy 70+</option>
                <option value={85}>Strong Buy 85+</option>
            </select>

            {/* Min Volume */}
            <label className="text-text-muted text-xs">Min Vol:</label>
            <select
                className={selectClass}
                value={filterState.minVolume}
                onChange={(e) => setFilter('minVolume', Number(e.target.value) as FilterState['minVolume'])}
            >
                <option value={0}>Any</option>
                <option value={500000}>500K+</option>
                <option value={1000000}>1M+</option>
                <option value={5000000}>5M+</option>
            </select>

            {/* Float */}
            <label className="text-text-muted text-xs">Float:</label>
            <select
                className={selectClass}
                value={filterState.floatCategory}
                onChange={(e) => setFilter('floatCategory', e.target.value as FilterState['floatCategory'])}
            >
                <option value="any">Any</option>
                <option value="nano">Nano</option>
                <option value="micro">Micro</option>
                <option value="small">Small</option>
            </select>

            {/* Catalyst */}
            <label className="text-text-muted text-xs">Catalyst:</label>
            <select
                className={selectClass}
                value={filterState.catalystType}
                onChange={(e) => setFilter('catalystType', e.target.value as FilterState['catalystType'])}
            >
                <option value="any">Any</option>
                <option value="8k">8-K Filed</option>
                <option value="contract">Contract</option>
                <option value="fda">FDA</option>
            </select>

            {/* Pump Risk */}
            <label className="text-text-muted text-xs flex items-center gap-1">
                Pump Risk:
                {pumpNotDefault && <span className="w-1.5 h-1.5 rounded-full bg-warning" />}
            </label>
            <select
                className={selectClass}
                value={filterState.maxPumpProbability}
                onChange={(e) => setFilter('maxPumpProbability', Number(e.target.value) as FilterState['maxPumpProbability'])}
            >
                <option value={1.0}>Any</option>
                <option value={0.25}>&lt;25%</option>
                <option value={0.50}>{'<50% ★ Rec'}</option>
                <option value={0.75}>&lt;75%</option>
            </select>

            {/* Right side */}
            <div className="ml-auto flex items-center gap-2">
                {/* Sort field */}
                <select
                    className={selectClass}
                    value={filterState.sortField}
                    onChange={(e) => setFilter('sortField', e.target.value as FilterState['sortField'])}
                >
                    <option value="score">Score</option>
                    <option value="time">Time</option>
                    <option value="volume">Volume</option>
                    <option value="volumeRatio">Vol Ratio</option>
                    <option value="sentiment">Sentiment</option>
                    <option value="pumpRisk">Pump Risk</option>
                </select>

                {/* Sort direction */}
                <button
                    onClick={() => setFilter('sortDirection', filterState.sortDirection === 'asc' ? 'desc' : 'asc')}
                    className="bg-bg-elevated border border-border px-3 py-1.5 text-sm text-text-primary rounded cursor-pointer hover:border-gold"
                >
                    {filterState.sortDirection === 'asc' ? '↑ ASC' : '↓ DESC'}
                </button>

                {/* Density */}
                <div className="flex">
                    {(['compact', 'standard'] as const).map((d) => (
                        <button
                            key={d}
                            onClick={() => setFilter('density', d)}
                            className={`px-3 py-1.5 text-xs font-semibold cursor-pointer first:rounded-l last:rounded-r border ${filterState.density === d
                                ? 'bg-gold text-bg-dark border-gold'
                                : 'bg-bg-elevated text-text-muted border-border hover:text-text-primary'
                                }`}
                        >
                            {d === 'compact' ? 'Compact' : 'Standard'}
                        </button>
                    ))}
                </div>

                {/* Reset */}
                {isNonDefault && (
                    <button onClick={resetFilters} className="text-text-muted text-sm hover:text-gold cursor-pointer">
                        Reset
                    </button>
                )}
            </div>
        </div>
    );
}

/* ================================================================== */
/*  SignalTable                                                        */
/* ================================================================== */
const SORT_FIELD_MAP: Record<string, FilterState['sortField']> = {
    Score: 'score',
    Volume: 'volume',
    'Vol Ratio': 'volumeRatio',
    Sentiment: 'sentiment',
    Pump: 'pumpRisk',
};

const COLUMN_HEADERS = [
    { label: 'Signal', width: 'w-[100px]', sortField: undefined },
    { label: 'Ticker', width: 'w-[80px]', sortField: undefined },
    { label: 'Company', width: 'w-[160px] hidden md:block', sortField: undefined },
    { label: 'Price', width: 'w-[80px]', sortField: undefined },
    { label: 'Change', width: 'w-[80px]', sortField: undefined },
    { label: 'Volume', width: 'w-[80px] hidden md:block', sortField: 'volume' as const },
    { label: 'Vol Ratio', width: 'w-[70px] hidden md:block', sortField: 'volumeRatio' as const },
    { label: 'Sentiment', width: 'w-[70px] hidden lg:block', sortField: 'sentiment' as const },
    { label: 'Pump', width: 'w-[70px]', sortField: 'pumpRisk' as const },
    { label: 'Score', width: 'w-[50px]', sortField: 'score' as const },
    { label: 'Age', width: 'w-[50px] hidden lg:block', sortField: undefined },
    { label: 'Trend', width: 'w-[64px]', sortField: undefined },
    { label: 'Actions', width: 'w-[80px]', sortField: undefined },
];

function SignalTable({
    signals,
    filterState,
    setFilter,
    resetFilters,
    isLoading,
    isNonDefault,
}: {
    signals: SignalItem[];
    filterState: FilterState;
    setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
    resetFilters: () => void;
    isLoading: boolean;
    isNonDefault: boolean;
}) {
    const router = useRouter();

    const handleSort = (field: FilterState['sortField']) => {
        if (filterState.sortField === field) {
            setFilter('sortDirection', filterState.sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setFilter('sortField', field);
            setFilter('sortDirection', 'desc');
        }
    };

    return (
        <div className="flex-1 overflow-y-auto overflow-x-auto">
            <div className="min-w-max">
                {/* Header row */}
                <div className="sticky top-0 z-10 flex items-center gap-0 h-9 border-b border-border text-[10px] uppercase tracking-wider text-text-muted font-semibold bg-bg-elevated px-0">
                    {COLUMN_HEADERS.map((col) => {
                        const isActive = col.sortField && filterState.sortField === col.sortField;
                        const arrow = isActive ? (filterState.sortDirection === 'asc' ? ' ▲' : ' ▼') : '';
                        return (
                            <div
                                key={col.label}
                                className={`${col.width} shrink-0 px-1 ${col.label === 'Score' ? 'text-center' : ''} ${col.sortField ? 'cursor-pointer hover:text-gold' : ''
                                    } ${isActive ? 'text-gold' : ''}`}
                                onClick={col.sortField ? () => handleSort(col.sortField!) : undefined}
                            >
                                {col.label === 'Signal' ? <span className="pl-1">{col.label}</span> : col.label}
                                {arrow}
                            </div>
                        );
                    })}
                </div>

                {/* Rows */}
                {isLoading ? (
                    <TableSkeleton rows={10} columns={7} />
                ) : signals.length === 0 ? (
                    <EmptyState
                        title="No signals found"
                        description={isNonDefault ? "No tickers match your current filters. Try relaxing the score or volume requirements." : "Waiting for next signal blast... Markets appear quiet."}
                        action={isNonDefault && (
                            <button
                                onClick={resetFilters}
                                className="px-6 py-2 bg-bg-elevated border border-border rounded text-sm text-text-primary hover:border-gold cursor-pointer"
                            >
                                Reset Filters
                            </button>
                        )}
                    />
                ) : (
                    signals.map((signal) => {
                        const isPump = (signal.pumpProbability ?? 0) > 0.60;
                        return (
                            <div
                                key={signal.symbol}
                                className={`${signal.isNew ? 'animate-slide-in-row' : ''} ${isPump ? 'border-l-2 border-l-signal-pump/50' : ''
                                    }`}
                            >
                                <TickerRow
                                    data={signal}
                                    variant={filterState.density}
                                    onDetailOpen={() => router.push(`/stocks/${signal.symbol}`)}
                                />
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

/* ================================================================== */
/*  TableFooter                                                        */
/* ================================================================== */
function TableFooter({
    count,
    total,
    buyPlus,
    watchlist,
    onRefresh,
}: {
    count: number;
    total: number;
    buyPlus: number;
    watchlist: number;
    onRefresh: () => void;
}) {
    const exportCSV = () => {
        const date = new Date().toISOString().slice(0, 10);
        const header = 'Ticker,Company,Price,Change%,Volume,VolumeRatio,Sentiment,PumpRisk,Score,Signal,Age';
        const rows = MOCK_TICKERS.map((t) =>
            [
                t.symbol,
                `"${t.companyName}"`,
                t.price.toFixed(2),
                t.changePercent.toFixed(2),
                t.volume,
                t.volumeRatio.toFixed(1),
                t.sentiment?.toFixed(2) ?? '',
                t.pumpProbability?.toFixed(2) ?? '',
                t.compositeScore,
                t.signalLevel,
                t.signalAge ?? '',
            ].join(',')
        );
        const csv = [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `psaa-signals-${date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex items-center justify-between px-6 py-3 border-t border-border bg-bg-elevated text-sm">
            <span className="text-text-muted">
                Showing {count} of {total} signals • {buyPlus} BUY+ • {watchlist} WATCHLIST
            </span>
            <span className="flex items-center gap-2 text-text-muted">
                Updated 3m ago
                <button onClick={onRefresh} className="hover:text-gold cursor-pointer" title="Refresh">⟳</button>
            </span>
            <button
                onClick={exportCSV}
                className="text-text-muted hover:text-gold text-sm cursor-pointer"
            >
                Export CSV ↓
            </button>
        </div>
    );
}

/* ================================================================== */
/*  Page                                                               */
/* ================================================================== */
export default function SignalsPage() {
    const feed = useSignalFeed();

    return (
        <div className="flex flex-col h-full">
            <LayoutA>
                <PageHeader title="LIVE SIGNAL FEED" subtitle="Real-time penny stock signals" liveIndicator />
            </LayoutA>

            <FilterToolbar
                filterState={feed.filterState}
                setFilter={feed.setFilter}
                resetFilters={feed.resetFilters}
                isNonDefault={feed.isNonDefault}
            />

            <SignalTable
                signals={feed.signals}
                filterState={feed.filterState}
                setFilter={feed.setFilter}
                resetFilters={feed.resetFilters}
                isLoading={feed.isLoading}
                isNonDefault={feed.isNonDefault}
            />

            <TableFooter
                count={feed.signals.length}
                total={feed.totalCount}
                buyPlus={feed.buyPlusCount}
                watchlist={feed.watchlistCount}
                onRefresh={feed.reload}
            />
        </div>
    );
}
