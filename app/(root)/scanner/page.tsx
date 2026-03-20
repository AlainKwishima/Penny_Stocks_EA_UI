'use client';

import { useState, useMemo } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { TickerRow, Skeleton } from '@/components/psaa/ui';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import {
    DEFAULT_SCANNER_FILTERS,
    SAVED_SCANS,
    type ScannerFilters,
} from '@/lib/psaa/saved-scans';

/* ================================================================== */
/*  ScannerFilterPanel                                                 */
/* ================================================================== */
function ScannerFilterPanel({
    filters,
    setFilters,
    onRun,
    onReset,
    loading,
}: {
    filters: ScannerFilters;
    setFilters: (f: ScannerFilters) => void;
    onRun: () => void;
    onReset: () => void;
    loading: boolean;
}) {
    const [collapsed, setCollapsed] = useState(false);
    const set = <K extends keyof ScannerFilters>(key: K, val: ScannerFilters[K]) =>
        setFilters({ ...filters, [key]: val });

    const selectClass = 'bg-bg-surface border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none cursor-pointer';
    const inputClass = 'bg-bg-surface border border-border text-text-primary text-sm px-2 py-1.5 rounded w-24 focus:border-gold focus:outline-none tabular';
    const labelClass = 'text-[11px] uppercase tracking-wider text-text-muted font-semibold mb-3 block';
    const groupClass = 'border-b border-border pb-4 mb-4';

    if (collapsed) {
        return (
            <div className="bg-bg-elevated border border-border rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm text-text-muted">Filters collapsed</span>
                <button onClick={() => setCollapsed(false)} className="text-sm text-gold cursor-pointer">▼ Expand</button>
            </div>
        );
    }

    return (
        <div className="bg-bg-elevated border border-border rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Scan Filters</h2>
                <button onClick={() => setCollapsed(true)} className="text-sm text-text-muted hover:text-gold cursor-pointer">▲ Collapse</button>
            </div>

            {/* GROUP: Price & Volume */}
            <div className={groupClass}>
                <span className={labelClass}>Price &amp; Volume</span>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="text-text-muted text-xs">Price:</label>
                    <div className="flex items-center gap-1">
                        <span className="text-text-faint text-xs">$</span>
                        <input type="number" className={inputClass} value={filters.priceMin || ''} onChange={(e) => set('priceMin', Number(e.target.value))} placeholder="Min" />
                        <span className="text-text-faint">–</span>
                        <span className="text-text-faint text-xs">$</span>
                        <input type="number" className={inputClass} value={filters.priceMax >= 999 ? '' : filters.priceMax} onChange={(e) => set('priceMax', Number(e.target.value) || 999)} placeholder="Max" />
                    </div>
                    <label className="text-text-muted text-xs">Vol:</label>
                    <select className={selectClass} value={filters.minVolume} onChange={(e) => set('minVolume', Number(e.target.value))}>
                        <option value={0}>Any</option>
                        <option value={100000}>100K+</option>
                        <option value={500000}>500K+</option>
                        <option value={1000000}>1M+</option>
                        <option value={5000000}>5M+</option>
                    </select>
                    <label className="text-text-muted text-xs">Vol Ratio ≥</label>
                    <input type="range" min={1} max={20} step={0.5} value={filters.volumeRatioMin} onChange={(e) => set('volumeRatioMin', Number(e.target.value))} className="w-28 accent-gold" />
                    <span className="text-text-primary text-sm tabular">{filters.volumeRatioMin.toFixed(1)}x avg</span>
                </div>
            </div>

            {/* GROUP: Signal & Risk */}
            <div className={groupClass}>
                <span className={labelClass}>Signal &amp; Risk</span>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="text-text-muted text-xs">Score ≥</label>
                    <input type="range" min={0} max={100} value={filters.minScore} onChange={(e) => set('minScore', Number(e.target.value))} className="w-28 accent-gold" />
                    <span className="text-text-primary text-sm tabular">{filters.minScore}</span>

                    <div className="flex items-center gap-2 ml-4">
                        {(['STRONG_BUY', 'BUY', 'WATCHLIST'] as const).map((lv) => (
                            <label key={lv} className="flex items-center gap-1 text-xs text-text-muted cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.signalLevels.includes(lv)}
                                    onChange={(e) => {
                                        const next = e.target.checked
                                            ? [...filters.signalLevels, lv]
                                            : filters.signalLevels.filter((s) => s !== lv);
                                        set('signalLevels', next);
                                    }}
                                    className="accent-gold"
                                />
                                {lv.replace('_', ' ')}
                            </label>
                        ))}
                    </div>

                    <label className="text-text-muted text-xs ml-4">Pump &lt;</label>
                    <input type="range" min={0} max={100} value={filters.maxPump} onChange={(e) => set('maxPump', Number(e.target.value))} className="w-24 accent-gold" />
                    <span className="text-text-primary text-sm tabular">{filters.maxPump}%</span>
                </div>
            </div>

            {/* GROUP: Filings */}
            <div className={groupClass}>
                <span className={labelClass}>Filings</span>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="text-text-muted text-xs">8-K in last:</label>
                    <select className={selectClass} value={filters.has8kIn} onChange={(e) => set('has8kIn', e.target.value)}>
                        <option value="any">Any</option>
                        <option value="24h">24h</option>
                        <option value="3d">3d</option>
                        <option value="7d">7d</option>
                        <option value="30d">30d</option>
                    </select>
                    <label className="text-text-muted text-xs">Catalyst ≥</label>
                    <input type="range" min={0} max={1} step={0.1} value={filters.minCatalyst} onChange={(e) => set('minCatalyst', Number(e.target.value))} className="w-24 accent-gold" />
                    <span className="text-text-primary text-sm tabular">{filters.minCatalyst.toFixed(1)}</span>
                    <label className="text-text-muted text-xs ml-4">Exclude S-1/S-3:</label>
                    <select className={selectClass} value={filters.excludeDilution} onChange={(e) => set('excludeDilution', e.target.value)}>
                        <option value="none">None</option>
                        <option value="30d">30d</option>
                        <option value="60d">60d</option>
                        <option value="90d">90d</option>
                    </select>
                    <label className="flex items-center gap-1 text-xs text-text-muted cursor-pointer ml-4">
                        <input type="checkbox" checked={filters.excludeGoingConcern} onChange={(e) => set('excludeGoingConcern', e.target.checked)} className="accent-gold" />
                        Exclude going concern
                    </label>
                </div>
            </div>

            {/* GROUP: Technical */}
            <div className="mb-4">
                <span className={labelClass}>Technical</span>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-1 text-xs text-text-muted cursor-pointer">
                        <input type="checkbox" checked={filters.aboveMA20} onChange={(e) => set('aboveMA20', e.target.checked)} className="accent-gold" />
                        Above MA20
                    </label>
                    <label className="text-text-muted text-xs ml-4">RSI:</label>
                    <input type="number" className={`${inputClass} w-16`} value={filters.rsiMin} onChange={(e) => set('rsiMin', Number(e.target.value))} />
                    <span className="text-text-faint">–</span>
                    <input type="number" className={`${inputClass} w-16`} value={filters.rsiMax} onChange={(e) => set('rsiMax', Number(e.target.value))} />
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onRun}
                    disabled={loading}
                    className="flex-1 bg-gold text-bg-dark font-semibold py-2.5 rounded text-sm cursor-pointer hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? '⏳ Scanning...' : '⏸ Run Scan'}
                </button>
                <button onClick={onReset} className="text-text-muted text-sm hover:text-gold cursor-pointer">Reset All</button>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  SavedScans                                                         */
/* ================================================================== */
function SavedScansBar({
    onSelect,
}: {
    onSelect: (filters: Partial<ScannerFilters>) => void;
}) {
    return (
        <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide">
            {SAVED_SCANS.map((scan) => (
                <button
                    key={scan.name}
                    onClick={() => onSelect(scan.filters)}
                    className="bg-bg-elevated border border-border hover:border-gold text-sm px-4 py-2 rounded-full text-text-muted hover:text-text-primary whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                    {scan.name}
                </button>
            ))}
        </div>
    );
}

/* ================================================================== */
/*  Column Headers                                                     */
/* ================================================================== */
const COL_HEADERS = [
    { label: 'Signal', w: 'w-[100px]' }, { label: 'Ticker', w: 'w-[80px]' }, { label: 'Company', w: 'w-[160px] hidden md:block' },
    { label: 'Price', w: 'w-[80px]' }, { label: 'Change', w: 'w-[80px]' }, { label: 'Volume', w: 'w-[80px] hidden md:block' },
    { label: 'Vol Ratio', w: 'w-[70px] hidden md:block' }, { label: 'Sentiment', w: 'w-[70px] hidden lg:block' }, { label: 'Pump', w: 'w-[70px]' },
    { label: 'Score', w: 'w-[50px] text-center' }, { label: 'Age', w: 'w-[50px] hidden lg:block' }, { label: 'Trend', w: 'w-[64px]' },
    { label: 'Actions', w: 'w-[80px]' },
];

/* ================================================================== */
/*  Page                                                               */
/* ================================================================== */
export default function ScannerPage() {
    const [filters, setFilters] = useState<ScannerFilters>({ ...DEFAULT_SCANNER_FILTERS });
    const [loading, setLoading] = useState(false);
    const [hasRun, setHasRun] = useState(false);
    const [scanTime, setScanTime] = useState(0);

    const results = useMemo(() => {
        if (!hasRun) return [];
        return MOCK_TICKERS.filter((t) => {
            if (t.price < filters.priceMin) return false;
            if (t.price > filters.priceMax) return false;
            if (t.volume < filters.minVolume) return false;
            if (t.volumeRatio < filters.volumeRatioMin) return false;
            if (t.compositeScore < filters.minScore) return false;
            if (!filters.signalLevels.includes(t.signalLevel)) return false;
            if ((t.pumpProbability ?? 0) * 100 > filters.maxPump) return false;
            return true;
        });
    }, [filters, hasRun]);

    const runScan = () => {
        setLoading(true);
        const start = Date.now();
        setTimeout(() => {
            setHasRun(true);
            setScanTime(((Date.now() - start) / 1000));
            setLoading(false);
        }, 1000);
    };

    const resetFilters = () => {
        setFilters({ ...DEFAULT_SCANNER_FILTERS });
        setHasRun(false);
    };

    const applySavedScan = (partial: Partial<ScannerFilters>) => {
        setFilters({ ...DEFAULT_SCANNER_FILTERS, ...partial });
        // Auto-run
        setLoading(true);
        setTimeout(() => {
            setHasRun(true);
            setScanTime(1.0);
            setLoading(false);
        }, 1000);
    };

    return (
        <div className="flex flex-col h-full">
            <LayoutA>
                <PageHeader title="MARKET SCANNER" subtitle="Find penny stock opportunities" />
            </LayoutA>

            <div className="px-6 space-y-3 mt-2">
                <ScannerFilterPanel
                    filters={filters}
                    setFilters={setFilters}
                    onRun={runScan}
                    onReset={resetFilters}
                    loading={loading}
                />

                <SavedScansBar onSelect={applySavedScan} />
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto mt-2">
                {loading ? (
                    <div className="px-6 space-y-2">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <Skeleton key={i} width="100%" height="44px" variant="rect" />
                        ))}
                    </div>
                ) : hasRun ? (
                    <>
                        {/* Summary bar */}
                        <div className="flex items-center justify-between px-6 py-2 border-b border-border bg-bg-elevated text-sm">
                            <span className="text-text-muted">{results.length} results found in {scanTime.toFixed(1)}s</span>
                            <div className="flex gap-3">
                                <button className="text-text-muted hover:text-gold text-sm cursor-pointer">Export CSV</button>
                                <button className="text-text-muted hover:text-gold text-sm cursor-pointer">Save as Watchlist</button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <div className="min-w-max">
                                {/* Table header */}
                                <div className="flex items-center gap-0 h-8 border-b border-border text-[10px] uppercase tracking-wider text-text-faint font-semibold bg-bg-elevated">
                                    {COL_HEADERS.map((h) => (
                                        <div key={h.label} className={`${h.w} shrink-0 px-1 ${h.label === 'Score' ? 'text-center' : ''}`}>{h.label}</div>
                                    ))}
                                </div>

                                {results.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-text-muted">
                                        <p className="mb-3">No tickers match your scan criteria. Try relaxing the filters.</p>
                                        <button onClick={resetFilters} className="px-4 py-2 bg-bg-elevated border border-border rounded text-sm text-text-primary hover:border-gold cursor-pointer">
                                            Reset Filters
                                        </button>
                                    </div>
                                ) : (
                                    results.map((t) => <TickerRow key={t.symbol} data={t} variant="compact" />)
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-text-muted">
                        <p className="text-lg mb-2">Configure filters and run a scan</p>
                        <p className="text-sm">Or click a saved scan template above to get started</p>
                    </div>
                )}
            </div>
        </div>
    );
}
