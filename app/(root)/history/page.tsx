'use client';

import { useState, useMemo } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { KpiCard, SignalBadge } from '@/components/psaa/ui';
import {
    TRADE_KPIS,
    MONTHLY_RETURNS,
    MOCK_TRADES,
    type TradeRecord,
    type ExitReason,
} from '@/lib/psaa/portfolio-data';

/* ====================================================================== */
/*  TradeHistorySummary                                                    */
/* ====================================================================== */
function TradeHistorySummary() {
    return (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <KpiCard label="Win Rate" value={`${TRADE_KPIS.winRate}%`} valueColor="#F1F5F9" />
            <KpiCard label="Profit Factor" value={TRADE_KPIS.profitFactor.toFixed(2)} valueColor="#F1F5F9" />
            <KpiCard label="Total Trades" value={TRADE_KPIS.totalTrades.toString()} valueColor="#F1F5F9" />
            <KpiCard
                label="Total P&L"
                value={`+$${TRADE_KPIS.totalPnl.toLocaleString()}`}
                valueColor="#00C875"
            />
        </div>
    );
}

/* ====================================================================== */
/*  MonthlyReturnsGrid                                                     */
/* ====================================================================== */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function cellBg(val: number | null): string {
    if (val === null) return '';
    const abs = Math.abs(val);
    if (val > 0) {
        if (abs > 10) return 'bg-positive/40';
        if (abs > 5) return 'bg-positive/20';
        if (abs > 2) return 'bg-positive/10';
        return 'bg-positive/5';
    }
    if (val < 0) {
        if (abs > 10) return 'bg-negative/40';
        if (abs > 5) return 'bg-negative/20';
        if (abs > 2) return 'bg-negative/10';
        return 'bg-negative/5';
    }
    return '';
}

function cellColor(val: number | null): string {
    if (val === null) return 'text-text-faint';
    if (val > 0) return 'text-positive';
    if (val < 0) return 'text-negative';
    return 'text-text-muted';
}

function MonthlyReturnsGrid() {
    return (
        <div className="mb-6">
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">
                Monthly Returns
            </h3>
            <div className="overflow-x-auto border border-border rounded-lg">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-bg-elevated">
                            <th className="text-[11px] text-text-muted font-semibold px-3 py-2 text-left">Year</th>
                            {MONTHS.map((m) => (
                                <th key={m} className="text-[11px] text-text-muted font-semibold px-2 py-2 text-center w-[60px]">
                                    {m}
                                </th>
                            ))}
                            <th className="text-[11px] text-text-muted font-semibold px-3 py-2 text-center w-[70px]">
                                Total
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {MONTHLY_RETURNS.map((row) => (
                            <tr key={row.year} className="border-t border-border">
                                <td className="px-3 py-2 text-text-primary font-semibold tabular">{row.year}</td>
                                {row.months.map((val, i) => (
                                    <td
                                        key={i}
                                        className={`px-2 py-2 text-center tabular text-xs ${cellColor(val)} ${cellBg(val)}`}
                                    >
                                        {val !== null ? `${val > 0 ? '+' : ''}${val.toFixed(1)}%` : '—'}
                                    </td>
                                ))}
                                <td className={`px-3 py-2 text-center tabular text-xs font-bold ${cellColor(row.total)} ${cellBg(row.total)}`}>
                                    {row.total > 0 ? '+' : ''}{row.total.toFixed(1)}%
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  ExitReasonChip                                                         */
/* ====================================================================== */
function ExitReasonChip({ reason }: { reason: ExitReason }) {
    const style =
        reason === 'STOP_LOSS'
            ? 'bg-negative/20 text-negative'
            : reason === 'TARGET'
                ? 'bg-positive/20 text-positive'
                : 'bg-border text-text-muted';

    const label = reason === 'STOP_LOSS' ? 'STOP LOSS' : reason;

    return (
        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${style}`}>
            {label}
        </span>
    );
}

/* ====================================================================== */
/*  FilterBar                                                              */
/* ====================================================================== */
type FilterCategory = 'all' | 'wins' | 'losses' | 'stop_losses';

function FilterBar({
    active,
    setActive,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
}: {
    active: FilterCategory;
    setActive: (c: FilterCategory) => void;
    dateFrom: string;
    dateTo: string;
    setDateFrom: (d: string) => void;
    setDateTo: (d: string) => void;
}) {
    const tabs: { label: string; value: FilterCategory }[] = [
        { label: 'All', value: 'all' },
        { label: 'Wins', value: 'wins' },
        { label: 'Losses', value: 'losses' },
        { label: 'Stop Losses', value: 'stop_losses' },
    ];

    return (
        <div className="flex flex-wrap items-center gap-3 mb-4">
            {tabs.map((t) => (
                <button
                    key={t.value}
                    onClick={() => setActive(t.value)}
                    className={`px-4 py-1.5 rounded text-sm font-medium cursor-pointer transition-colors border ${active === t.value
                        ? 'bg-gold text-bg-dark border-gold'
                        : 'bg-bg-elevated text-text-muted border-border hover:text-text-primary hover:border-border-bright'
                        }`}
                >
                    {t.label}
                </button>
            ))}

            <div className="ml-auto flex items-center gap-2 text-sm">
                <label className="text-text-muted text-xs">From:</label>
                <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="bg-bg-elevated border border-border text-text-primary text-sm px-2 py-1 rounded"
                />
                <label className="text-text-muted text-xs">To:</label>
                <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="bg-bg-elevated border border-border text-text-primary text-sm px-2 py-1 rounded"
                />
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  TradeHistoryTable                                                       */
/* ====================================================================== */
const TRADE_HEADERS = [
    'DATE', 'TICKER', 'SIGNAL', 'ENTRY', 'EXIT',
    'RETURN %', 'HOLD DAYS', 'EXIT REASON',
];

function TradeHistoryTable({ trades }: { trades: TradeRecord[] }) {
    return (
        <div className="overflow-x-auto border border-border rounded-lg">
            {/* Header */}
            <div className="flex items-center h-9 border-b border-border text-[11px] uppercase tracking-wider text-text-muted font-semibold bg-bg-elevated px-2">
                {TRADE_HEADERS.map((h) => (
                    <div
                        key={h}
                        className={`shrink-0 px-2 ${h === 'DATE' ? 'w-[100px]' : ''
                            }${h === 'TICKER' ? 'w-[80px]' : ''
                            }${h === 'SIGNAL' ? 'w-[130px]' : ''
                            }${h === 'ENTRY' ? 'w-[80px]' : ''
                            }${h === 'EXIT' ? 'w-[80px]' : ''
                            }${h === 'RETURN %' ? 'w-[100px]' : ''
                            }${h === 'HOLD DAYS' ? 'w-[80px]' : ''
                            }${h === 'EXIT REASON' ? 'w-[110px]' : ''
                            }`}
                    >
                        {h}
                    </div>
                ))}
            </div>

            {/* Rows */}
            {trades.length === 0 ? (
                <div className="py-12 text-center text-text-muted">No trades match the current filters</div>
            ) : (
                trades.map((t) => (
                    <div
                        key={t.id}
                        className="flex items-center h-10 border-b border-border hover:bg-bg-elevated/50 transition-colors px-2"
                    >
                        <div className="w-[100px] shrink-0 px-2 tabular text-text-secondary text-sm">{t.date}</div>
                        <div className="w-[80px] shrink-0 px-2 text-gold font-bold text-sm">${t.symbol}</div>
                        <div className="w-[130px] shrink-0 px-2">
                            <SignalBadge level={t.signalLevel} size="sm" />
                        </div>
                        <div className="w-[80px] shrink-0 px-2 tabular text-text-secondary text-sm">${t.entry.toFixed(2)}</div>
                        <div className="w-[80px] shrink-0 px-2 tabular text-text-secondary text-sm">${t.exit.toFixed(2)}</div>
                        <div className={`w-[100px] shrink-0 px-2 tabular font-semibold text-sm ${t.returnPct >= 0 ? 'text-positive' : 'text-negative'}`}>
                            {t.returnPct >= 0 ? '+' : ''}{t.returnPct.toFixed(1)}%
                        </div>
                        <div className="w-[80px] shrink-0 px-2 tabular text-text-secondary text-sm">{t.holdDays}d</div>
                        <div className="w-[110px] shrink-0 px-2">
                            <ExitReasonChip reason={t.exitReason} />
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function HistoryPage() {
    const [filter, setFilter] = useState<FilterCategory>('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const filteredTrades = useMemo(() => {
        let trades = MOCK_TRADES;
        if (filter === 'wins') trades = trades.filter((t) => t.returnPct > 0);
        else if (filter === 'losses') trades = trades.filter((t) => t.returnPct < 0);
        else if (filter === 'stop_losses') trades = trades.filter((t) => t.exitReason === 'STOP_LOSS');

        if (dateFrom) trades = trades.filter((t) => t.date >= dateFrom);
        if (dateTo) trades = trades.filter((t) => t.date <= dateTo);

        return trades;
    }, [filter, dateFrom, dateTo]);

    return (
        <LayoutA>
            <PageHeader title="TRADE HISTORY" subtitle="Past performance & analytics" />

            <div className="mt-6">
                <TradeHistorySummary />
                <MonthlyReturnsGrid />

                <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">
                    Trade Log
                </h3>
                <FilterBar
                    active={filter}
                    setActive={setFilter}
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                    setDateFrom={setDateFrom}
                    setDateTo={setDateTo}
                />
                <TradeHistoryTable trades={filteredTrades} />
            </div>
        </LayoutA>
    );
}
