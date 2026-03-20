'use client';

import { useState, useMemo } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { MOCK_FILINGS, type SecFiling } from '@/lib/psaa/models-backtest-sec-data';

/* ====================================================================== */
/*  FilterBar                                                              */
/* ====================================================================== */
function FilterBar({
    formFilter,
    setFormFilter,
    catalystOnly,
    setCatalystOnly,
    watchlistOnly,
    setWatchlistOnly,
    search,
    setSearch,
}: {
    formFilter: string;
    setFormFilter: (v: string) => void;
    catalystOnly: boolean;
    setCatalystOnly: (v: boolean) => void;
    watchlistOnly: boolean;
    setWatchlistOnly: (v: boolean) => void;
    search: string;
    setSearch: (v: string) => void;
}) {
    return (
        <div className="flex flex-wrap items-center gap-3 mb-4">
            <select
                value={formFilter}
                onChange={(e) => setFormFilter(e.target.value)}
                className="bg-bg-elevated border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none cursor-pointer"
            >
                <option value="all">All Forms</option>
                <option value="8-K">8-K</option>
                <option value="10-K">10-K</option>
                <option value="10-Q">10-Q</option>
                <option value="S-1">S-1</option>
                <option value="S-3">S-3</option>
                <option value="4">Form 4</option>
            </select>

            <button
                onClick={() => setCatalystOnly(!catalystOnly)}
                className={`px-3 py-1.5 rounded text-sm font-medium cursor-pointer transition-colors border ${catalystOnly
                    ? 'bg-gold text-bg-dark border-gold'
                    : 'bg-bg-elevated text-text-muted border-border hover:text-text-primary'
                    }`}
            >
                Catalyst ≥ 0.5
            </button>

            <button
                onClick={() => setWatchlistOnly(!watchlistOnly)}
                className={`px-3 py-1.5 rounded text-sm font-medium cursor-pointer transition-colors border ${watchlistOnly
                    ? 'bg-gold text-bg-dark border-gold'
                    : 'bg-bg-elevated text-text-muted border-border hover:text-text-primary'
                    }`}
            >
                Watchlist Only
            </button>

            <div className="ml-auto">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search ticker..."
                    className="bg-bg-elevated border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none placeholder:text-text-muted/50 w-40"
                />
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Row Styling Logic                                                      */
/* ====================================================================== */
function getRowStyles(f: SecFiling): string {
    if (f.isGoingConcern) return 'bg-negative/10 border-l-4 border-l-negative';
    if (f.isDilution) return 'bg-negative/5 border-l-4 border-l-negative';
    if (f.catalyst > 0.80) return 'bg-positive/5 border-l-4 border-l-positive';
    if (f.catalyst > 0.60) return 'bg-gold/5 border-l-4 border-l-gold';
    if (f.isNew) return 'border-l-4 border-l-info animate-pulse';
    return '';
}

/* ====================================================================== */
/*  FilingsTable                                                           */
/* ====================================================================== */
function FilingsTable({
    filings,
    onSelect,
}: {
    filings: SecFiling[];
    onSelect: (f: SecFiling) => void;
}) {
    return (
        <div className="border border-border rounded-lg overflow-hidden">
            {/* Header */}
            <div className="grid bg-bg-elevated text-[11px] uppercase tracking-wider text-text-muted font-semibold px-4 py-2" style={{ gridTemplateColumns: '80px 80px 60px 90px 90px 1fr' }}>
                <span>Time</span>
                <span>Ticker</span>
                <span>Form</span>
                <span>Catalyst</span>
                <span>Dilution?</span>
                <span>Summary</span>
            </div>

            {filings.length === 0 ? (
                <div className="py-12 text-center text-text-muted text-sm">No filings match filters</div>
            ) : (
                filings.map((f) => (
                    <div
                        key={f.id}
                        onClick={() => onSelect(f)}
                        className={`grid px-4 py-3 border-t border-border cursor-pointer hover:bg-bg-elevated/50 transition-colors items-center ${getRowStyles(f)}`}
                        style={{ gridTemplateColumns: '80px 80px 60px 90px 90px 1fr' }}
                    >
                        <span className="text-text-secondary text-sm tabular">
                            {f.time}
                            {f.isNew && (
                                <span className="ml-1 text-[10px] font-bold text-info bg-info/20 px-1 py-0.5 rounded">NEW</span>
                            )}
                        </span>
                        <span className="text-gold font-bold text-sm">${f.ticker}</span>
                        <span className="text-text-primary text-sm">{f.form}</span>
                        <span>
                            {f.catalyst > 0.80 && (
                                <span className="text-[10px] font-bold bg-positive/20 text-positive px-1.5 py-0.5 rounded">
                                    STRONG {f.catalyst.toFixed(2)}
                                </span>
                            )}
                            {f.catalyst > 0.60 && f.catalyst <= 0.80 && (
                                <span className="text-[10px] font-bold bg-gold/20 text-gold px-1.5 py-0.5 rounded">
                                    {f.catalyst.toFixed(2)}
                                </span>
                            )}
                            {f.catalyst <= 0.60 && (
                                <span className="text-text-muted text-xs tabular">{f.catalyst.toFixed(2)}</span>
                            )}
                        </span>
                        <span>
                            {f.isDilution && (
                                <span className="text-[10px] font-bold bg-negative/20 text-negative px-1.5 py-0.5 rounded">
                                    DILUTION ⚠
                                </span>
                            )}
                            {f.isGoingConcern && (
                                <span className="text-[10px] font-bold bg-negative/20 text-negative px-1.5 py-0.5 rounded">
                                    GOING CONCERN
                                </span>
                            )}
                            {!f.isDilution && !f.isGoingConcern && (
                                <span className="text-text-muted text-xs">—</span>
                            )}
                        </span>
                        <span className="text-text-secondary text-sm truncate">{f.summary}</span>
                    </div>
                ))
            )}
        </div>
    );
}

/* ====================================================================== */
/*  Filing Detail Sheet (slide-over)                                       */
/* ====================================================================== */
function FilingDetailSheet({
    filing,
    onClose,
}: {
    filing: SecFiling;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40" />

            {/* Sheet */}
            <div
                className="relative w-[40vw] min-w-[400px] h-full bg-bg-surface border-l border-border overflow-y-auto animate-[slideInRight_0.2s_ease]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-text-muted hover:text-text-primary text-lg cursor-pointer z-10"
                >
                    ✕
                </button>

                {/* Header */}
                <div className="px-6 py-5 border-b border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-gold font-bold text-xl">${filing.ticker}</span>
                        <span className="text-text-primary text-lg">{filing.form}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-text-muted">
                        <span>{filing.companyName}</span>
                        <span>•</span>
                        <span>{filing.time}</span>
                    </div>
                    <a
                        href="#"
                        className="text-info text-sm mt-2 inline-block hover:underline"
                        onClick={(e) => e.preventDefault()}
                    >
                        View on EDGAR ↗
                    </a>
                </div>

                {/* Keyword pills */}
                {(filing.catalyst > 0.6 || filing.isDilution) && (
                    <div className="px-6 py-3 border-b border-border flex flex-wrap gap-2">
                        {filing.keywords.map((kw) => (
                            <span
                                key={kw}
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${filing.isDilution
                                    ? 'bg-negative/20 text-negative'
                                    : 'bg-gold/20 text-gold'
                                    }`}
                            >
                                {kw}
                            </span>
                        ))}
                    </div>
                )}

                {/* Summary */}
                <div className="px-6 py-4">
                    <h4 className="text-text-muted text-xs uppercase mb-2">Summary</h4>
                    <div className="bg-bg-elevated rounded-lg p-4 text-sm text-text-secondary leading-relaxed">
                        {filing.summary}
                    </div>
                </div>

                {/* Status rows */}
                <div className="px-6 py-4 space-y-3">
                    <div className="flex items-center gap-3">
                        <span className="text-text-muted text-xs uppercase w-28">Catalyst Score</span>
                        <span className={`tabular font-medium ${filing.catalyst > 0.6 ? 'text-positive' : 'text-text-secondary'}`}>
                            {filing.catalyst.toFixed(2)}
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-text-muted text-xs uppercase w-28">Dilution Risk</span>
                        {filing.isDilution ? (
                            <span className="text-negative font-semibold">⚠ Yes — Dilutive filing detected</span>
                        ) : (
                            <span className="text-positive">✓ No dilution indicators</span>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-text-muted text-xs uppercase w-28">Going Concern</span>
                        {filing.isGoingConcern ? (
                            <span className="text-negative font-semibold">⚠ Auditor-flagged going concern</span>
                        ) : (
                            <span className="text-positive">✓ No going concern indicators</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function SecFilingsPage() {
    const [formFilter, setFormFilter] = useState('all');
    const [catalystOnly, setCatalystOnly] = useState(false);
    const [watchlistOnly, setWatchlistOnly] = useState(false);
    const [search, setSearch] = useState('');
    const [selectedFiling, setSelectedFiling] = useState<SecFiling | null>(null);

    const newCount = MOCK_FILINGS.filter((f) => f.isNew).length;
    const catalystCount = MOCK_FILINGS.filter((f) => f.catalyst > 0.6).length;
    const dilutionCount = MOCK_FILINGS.filter((f) => f.isDilution).length;

    const filteredFilings = useMemo(() => {
        let filings = MOCK_FILINGS;
        if (formFilter !== 'all') filings = filings.filter((f) => f.form === formFilter);
        if (catalystOnly) filings = filings.filter((f) => f.catalyst >= 0.5);
        if (search) filings = filings.filter((f) => f.ticker.toLowerCase().includes(search.toLowerCase()));
        return filings;
    }, [formFilter, catalystOnly, search]);

    return (
        <LayoutA>
            <PageHeader
                title="SEC FILINGS MONITOR"
                subtitle={`${newCount} new today • ${catalystCount} catalyst detections • ${dilutionCount} dilution alerts`}
            />

            <div className="mt-6">
                <FilterBar
                    formFilter={formFilter}
                    setFormFilter={setFormFilter}
                    catalystOnly={catalystOnly}
                    setCatalystOnly={setCatalystOnly}
                    watchlistOnly={watchlistOnly}
                    setWatchlistOnly={setWatchlistOnly}
                    search={search}
                    setSearch={setSearch}
                />
                <FilingsTable filings={filteredFilings} onSelect={setSelectedFiling} />
            </div>

            {selectedFiling && (
                <FilingDetailSheet filing={selectedFiling} onClose={() => setSelectedFiling(null)} />
            )}
        </LayoutA>
    );
}
