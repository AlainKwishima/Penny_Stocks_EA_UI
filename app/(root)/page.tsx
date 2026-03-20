'use client';

import { useState } from 'react';
import Link from 'next/link';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { useHalt } from '@/components/psaa/shell/HaltContext';
import { KpiCard, TickerRow, PumpBar, ToastProvider, useToast } from '@/components/psaa/ui';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import type { SignalLevel } from '@/lib/psaa/tokens';
import { useAppState } from '@/lib/psaa/store/appStore';

/* ================================================================== */
/*  HeroKpiRow                                                         */
/* ================================================================== */
function HeroKpiRow() {
    const { portfolio } = useAppState();
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <KpiCard
                label="Portfolio Value"
                value={`$${portfolio.portfolioValue.toLocaleString()}`}
                change={{ absolute: portfolio.unrealizedPnl, percent: portfolio.unrealizedPnlPct }}
                isLive
                secondary={[
                    { label: '24h High', value: `$${(portfolio.portfolioValue * 1.01).toLocaleString()}` },
                    { label: '24h Low', value: `$${(portfolio.portfolioValue * 0.99).toLocaleString()}` },
                ]}
            />
            <KpiCard
                label="Today's P&L"
                value={`${portfolio.unrealizedPnl >= 0 ? '+' : ''}$${Math.abs(portfolio.unrealizedPnl).toLocaleString()}`}
                valueColor={portfolio.unrealizedPnl >= 0 ? '#00C875' : '#FF4D4D'}
                change={{ absolute: portfolio.unrealizedPnl, percent: portfolio.unrealizedPnlPct }}
                secondary={[
                    { label: 'Realized', value: `$${portfolio.todayRealized.toLocaleString()}` },
                    { label: 'Unrealized', value: `$${portfolio.unrealizedPnl.toLocaleString()}` },
                ]}
            />
            <div className="bg-bg-surface border border-border rounded-lg p-5 min-w-[200px] h-36">
                <div className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-1">Open Positions</div>
                <div className="font-display text-4xl font-bold text-text-primary">7/15</div>
                <div className="w-full h-1 bg-border rounded mt-2 mb-3">
                    <div className="h-full rounded bg-gold" style={{ width: `${(7 / 15) * 100}%` }} />
                </div>
                <div className="border-t border-border pt-2 grid grid-cols-2 gap-2">
                    <div><div className="text-text-muted text-xs">Largest</div><div className="tabular text-sm text-text-primary">MDRX 3.2%</div></div>
                    <div><div className="text-text-muted text-xs">Cash</div><div className="tabular text-sm text-text-primary">${portfolio.cash.toLocaleString()}</div></div>
                </div>
            </div>
            <KpiCard
                label="Signals Today"
                value={24}
                secondary={[
                    { label: 'BUY+', value: '8' },
                    { label: 'Watchlist', value: '16' },
                ]}
                isLive
            />
            <KpiCard
                label="Model Confidence"
                value="71%"
                secondary={[
                    { label: 'LightGBM AUC', value: '0.64' },
                    { label: 'Last Train', value: '2d ago' },
                ]}
            />
        </div>
    );
}

/* ================================================================== */
/*  TopSignalsPanel                                                    */
/* ================================================================== */
type FilterTab = 'All' | 'BUY+' | 'WATCHLIST+';
const BUY_LEVELS: SignalLevel[] = ['STRONG_BUY', 'BUY'];
const WATCH_LEVELS: SignalLevel[] = ['STRONG_BUY', 'BUY', 'WATCHLIST'];

function TopSignalsPanel() {
    const [tab, setTab] = useState<FilterTab>('All');

    const filtered = MOCK_TICKERS.filter((t) => {
        if (tab === 'BUY+') return BUY_LEVELS.includes(t.signalLevel);
        if (tab === 'WATCHLIST+') return WATCH_LEVELS.includes(t.signalLevel);
        return true;
    }).slice(0, 8);

    const tabs: FilterTab[] = ['All', 'BUY+', 'WATCHLIST+'];

    return (
        <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary">Top Signals</h2>
                    <span className="relative flex h-2 w-2">
                        <span className="animate-pulse-live absolute inline-flex h-full w-full rounded-full bg-positive opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-positive" />
                    </span>
                    <span className="tabular text-xs text-text-muted bg-bg-elevated px-2 py-0.5 rounded-full">{MOCK_TICKERS.length}</span>
                </div>
                <Link href="/signals" className="text-xs text-gold hover:text-gold-light">View All →</Link>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1 px-4 py-2 border-b border-border">
                {tabs.map((t) => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${tab === t ? 'bg-gold text-bg-dark' : 'bg-bg-elevated text-text-muted hover:text-text-primary'
                            }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {/* Table header */}
            <div className="overflow-x-auto">
                <div className="min-w-max">
                    <div className="flex items-center gap-0 h-8 border-b border-border text-[10px] uppercase tracking-wider text-text-faint font-semibold bg-bg-dark/50 px-0">
                        <div className="w-[100px] px-2 shrink-0">Signal</div>
                        <div className="w-[80px] shrink-0 px-1">Ticker</div>
                        <div className="w-[160px] shrink-0 px-1 hidden md:block">Company</div>
                        <div className="w-[80px] shrink-0 px-1">Price</div>
                        <div className="w-[80px] shrink-0 px-1">Change</div>
                        <div className="w-[80px] shrink-0 px-1 hidden md:block">Volume</div>
                        <div className="w-[70px] shrink-0 px-1 hidden md:block">Vol Ratio</div>
                        <div className="w-[70px] shrink-0 px-1 hidden lg:block">Sentiment</div>
                        <div className="w-[70px] shrink-0 px-1">Pump</div>
                        <div className="w-[50px] shrink-0 px-1 text-center">Score</div>
                        <div className="w-[50px] shrink-0 px-1 hidden lg:block">Age</div>
                        <div className="w-[64px] shrink-0 px-1">Trend</div>
                        <div className="w-[80px] shrink-0 px-1">Actions</div>
                    </div>

                    {/* Rows */}
                    {filtered.map((ticker) => (
                        <TickerRow key={ticker.symbol} data={ticker} variant="compact" />
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-border text-xs text-text-muted">
                <span>Showing {filtered.length} of {MOCK_TICKERS.length} signals • Updated 3m ago</span>
                <button className="text-text-muted hover:text-gold cursor-pointer">⟳</button>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  PortfolioSnapshot                                                  */
/* ================================================================== */
const PORTFOLIO = [
    { ticker: 'XTIA', price: 0.12, pnl: 8.33, pct: 18 },
    { ticker: 'FFIE', price: 0.15, pnl: 6.67, pct: 22 },
    { ticker: 'SNDL', price: 1.85, pnl: 3.93, pct: 28 },
    { ticker: 'MULN', price: 0.08, pnl: -2.10, pct: 12 },
    { ticker: 'BIOR', price: 0.45, pnl: 7.14, pct: 20 },
];

function PortfolioSnapshot() {
    const { portfolio } = useAppState();
    return (
        <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary">Portfolio</h2>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${portfolio.unrealizedPnlPct >= 0 ? 'text-positive bg-positive/10' : 'text-negative bg-negative/10'}`}>
                    {portfolio.unrealizedPnlPct >= 0 ? '+' : ''}{portfolio.unrealizedPnlPct.toFixed(2)}%
                </span>
            </div>

            {/* Column headers */}
            <div className="grid grid-cols-4 px-4 py-1.5 text-[11px] uppercase text-text-faint tracking-wider border-b border-border">
                <span>Ticker</span><span className="text-right">Price</span><span className="text-right">P&L%</span><span className="text-right">% Port</span>
            </div>

            {/* Rows */}
            {PORTFOLIO.map((r) => (
                <div key={r.ticker} className="grid grid-cols-4 px-4 py-2 h-9 items-center text-sm border-b border-border hover:bg-bg-elevated transition-colors">
                    <span className="text-gold font-semibold text-xs">{r.ticker}</span>
                    <span className="text-right tabular text-text-primary">${r.price.toFixed(2)}</span>
                    <span className={`text-right tabular ${r.pnl >= 0 ? 'text-positive' : 'text-negative'}`}>
                        {r.pnl >= 0 ? '+' : ''}{r.pnl.toFixed(2)}%
                    </span>
                    <span className="text-right tabular text-text-muted">{r.pct}%</span>
                </div>
            ))}

            {/* Total row */}
            <div className="grid grid-cols-4 px-4 py-2 h-9 items-center text-sm font-bold bg-bg-elevated text-text-primary">
                <span>Total</span>
                <span className="text-right tabular">${portfolio.portfolioValue.toLocaleString()}</span>
                <span className={`text-right tabular ${portfolio.unrealizedPnlPct >= 0 ? 'text-positive' : 'text-negative'}`}>
                    {portfolio.unrealizedPnlPct >= 0 ? '+' : ''}{portfolio.unrealizedPnlPct.toFixed(2)}%
                </span>
                <span className="text-right tabular">100%</span>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  RiskGauge (SVG)                                                    */
/* ================================================================== */
interface GaugeProps {
    label: string;
    value: number;
    max: number;
    warningAt: number;
    criticalAt: number;
}

function RiskGauge({ label, value, max, warningAt, criticalAt }: GaugeProps) {
    const r = 32;
    const circ = 2 * Math.PI * r;
    const pct = Math.min(value / max, 1);
    const offset = circ * (1 - pct);
    const color = value >= criticalAt ? '#FF4D4D' : value >= warningAt ? '#FF8C00' : '#00C875';

    return (
        <div className="flex flex-col items-center gap-1">
            <svg width={80} height={80} viewBox="0 0 80 80" className="-rotate-90">
                <circle cx={40} cy={40} r={r} strokeWidth={8} stroke="#374151" fill="none" />
                <circle
                    cx={40} cy={40} r={r}
                    strokeWidth={8} stroke={color} fill="none"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="transition-all duration-slow"
                />
            </svg>
            <span className="text-[13px] font-bold tabular -mt-[52px] mb-[28px]" style={{ color }}>
                {value.toFixed(1)}%
            </span>
            <span className="text-[11px] text-text-muted uppercase tracking-wider">{label}</span>
        </div>
    );
}

function RiskGauges() {
    const { isHalted } = useHalt();

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-4 relative">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary mb-4">Risk Gauges</h2>
            <div className="flex justify-around">
                <RiskGauge label="Daily Loss" value={0.0} max={3} warningAt={2} criticalAt={2.8} />
                <RiskGauge label="Drawdown" value={2.3} max={15} warningAt={10} criticalAt={13} />
                <RiskGauge label="Exposure" value={25.7} max={80} warningAt={60} criticalAt={75} />
            </div>

            {/* HALT overlay */}
            {isHalted && (
                <div className="absolute inset-0 bg-negative/20 rounded-lg flex items-center justify-center z-10">
                    <span className="text-negative font-bold text-lg">⏸ TRADING HALTED</span>
                </div>
            )}
        </div>
    );
}

/* ================================================================== */
/*  PumpWatchPanel                                                     */
/* ================================================================== */
function PumpWatchPanel() {
    const pumps = MOCK_TICKERS.filter((t) => (t.pumpProbability ?? 0) > 0.40)
        .sort((a, b) => (b.pumpProbability ?? 0) - (a.pumpProbability ?? 0))
        .slice(0, 3);

    return (
        <div className="rounded-lg p-4" style={{ background: '#0D0A1A', border: '1px solid rgba(168,85,247,0.3)' }}>
            <h2 className="text-sm font-semibold text-signal-pump mb-3">⚠ PUMP WATCH</h2>
            {pumps.length === 0 ? (
                <p className="text-positive text-sm">✓ No elevated pump activity</p>
            ) : (
                <div className="space-y-3">
                    {pumps.map((t) => (
                        <div key={t.symbol} className="flex items-center gap-3">
                            <span className="text-gold font-semibold text-sm w-[50px]">{t.symbol}</span>
                            <span className="tabular text-text-primary text-sm w-[55px]">${t.price.toFixed(2)}</span>
                            <PumpBar probability={t.pumpProbability!} />
                            <span className="tabular text-[11px] font-semibold text-signal-pump">
                                {Math.round(t.pumpProbability! * 100)}%
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ================================================================== */
/*  MarketOverview (placeholder)                                       */
/* ================================================================== */
function MarketOverview() {
    const indices = [
        { name: 'SPY', value: '445.28', change: '+0.42%', color: '#00C875' },
        { name: 'QQQ', value: '372.15', change: '+0.68%', color: '#00C875' },
        { name: 'IWM', value: '198.44', change: '-0.12%', color: '#FF4D4D' },
        { name: 'VIX', value: '14.82', change: '-1.32%', color: '#00C875' },
    ];

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary mb-3">Market Overview</h2>
            <div className="space-y-2">
                {indices.map((idx) => (
                    <div key={idx.name} className="flex items-center justify-between">
                        <span className="text-text-muted text-sm">{idx.name}</span>
                        <div className="flex items-center gap-3">
                            <span className="tabular text-sm text-text-primary">{idx.value}</span>
                            <span className="tabular text-xs font-semibold" style={{ color: idx.color }}>{idx.change}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ================================================================== */
/*  PipelineHealth                                                     */
/* ================================================================== */
interface ServiceItem {
    name: string;
    status: 'OK' | 'WARNING' | 'ERROR' | 'LOADING';
}

const SERVICES: ServiceItem[] = [
    { name: 'Polygon.io', status: 'OK' },
    { name: 'Kafka', status: 'OK' },
    { name: 'Redis', status: 'OK' },
    { name: 'TimescaleDB', status: 'OK' },
    { name: 'Model Server', status: 'OK' },
    { name: 'SEC Watcher', status: 'OK' },
];

const statusDot: Record<string, string> = {
    OK: 'bg-positive',
    WARNING: 'bg-warning animate-pulse',
    ERROR: 'bg-negative',
    LOADING: 'bg-text-faint animate-pulse',
};

const statusText: Record<string, string> = {
    OK: 'text-positive',
    WARNING: 'text-warning',
    ERROR: 'text-negative',
    LOADING: 'text-text-faint',
};

function PipelineHealth() {
    const degraded = SERVICES.filter((s) => s.status !== 'OK').length;

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary mb-3">Pipeline Health</h2>
            <div className="grid grid-cols-2 gap-2">
                {SERVICES.map((s) => (
                    <div key={s.name} className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot[s.status]}`} />
                        <span className="text-sm text-text-muted">{s.name}</span>
                        <span className={`text-xs ml-auto ${statusText[s.status]}`}>{s.status}</span>
                    </div>
                ))}
            </div>
            <div className="mt-3 pt-2 border-t border-border">
                {degraded === 0 ? (
                    <span className="text-xs text-positive">✓ All systems operational</span>
                ) : (
                    <span className="text-xs text-warning">⚠ {degraded} service(s) degraded</span>
                )}
            </div>
        </div>
    );
}

/* ================================================================== */
/*  DevControls                                                        */
/* ================================================================== */
function DevControls() {
    const { isHalted, setHalted } = useHalt();

    if (process.env.NODE_ENV !== 'development') return null;

    return (
        <div className="fixed bottom-4 right-4 z-50 bg-bg-elevated border border-gold/50 rounded-lg p-3 text-xs space-y-2 shadow-card">
            <div className="text-text-muted font-semibold uppercase tracking-wider mb-1">Dev Controls</div>
            <button
                onClick={() => setHalted(!isHalted)}
                className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer w-full ${isHalted ? 'bg-negative text-white' : 'bg-bg-surface border border-border text-text-muted hover:border-negative'
                    }`}
            >
                {isHalted ? '⏸ HALT ACTIVE — Click to Resume' : 'Toggle HALT'}
            </button>
        </div>
    );
}

/* ================================================================== */
/*  Dashboard Page                                                     */
/* ================================================================== */
export default function DashboardPage() {
    return (
        <ToastProvider>
            <LayoutA>
                <PageHeader title="Command Center" subtitle="Dashboard" liveIndicator />

                <div className="space-y-4 mt-4">
                    {/* Row 1 — Hero KPIs */}
                    <HeroKpiRow />

                    {/* Row 2 — Signals + Right Column */}
                    <div className="grid grid-cols-12 gap-4">
                        <div className="col-span-12 xl:col-span-7">
                            <TopSignalsPanel />
                        </div>
                        <div className="col-span-12 xl:col-span-5 space-y-4">
                            <PortfolioSnapshot />
                            <RiskGauges />
                        </div>
                    </div>

                    {/* Row 3 — Pump + Market + Pipeline */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <PumpWatchPanel />
                        <MarketOverview />
                        <PipelineHealth />
                    </div>
                </div>

                {/* Dev controls */}
                <DevControls />
            </LayoutA>
        </ToastProvider>
    );
}
