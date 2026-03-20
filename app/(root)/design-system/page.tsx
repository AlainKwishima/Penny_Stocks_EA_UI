'use client';

import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import {
    SignalBadge,
    PriceCell,
    KpiCard,
    TickerRow,
    PumpBar,
    Sparkline,
    Skeleton,
    ToastProvider,
    useToast,
} from '@/components/psaa/ui';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import type { SignalLevel } from '@/lib/psaa/tokens';

const SIGNAL_LEVELS: SignalLevel[] = [
    'STRONG_BUY', 'BUY', 'WATCHLIST', 'NEUTRAL', 'CAUTION', 'AVOID', 'PUMP', 'HALTED',
];

function ToastDemo() {
    const { toast } = useToast();

    return (
        <div className="flex flex-wrap gap-2">
            <button
                onClick={() => toast({ type: 'STRONG_BUY', title: 'XTIA ▲▲ Strong Buy', message: 'Composite 91 — Volume spike 7.2x detected' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-positive hover:border-positive cursor-pointer"
            >
                Strong Buy Toast
            </button>
            <button
                onClick={() => toast({ type: 'BUY', title: 'SNDL ▲ Buy', message: 'Score 78, sentiment 0.28' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-positive hover:border-positive cursor-pointer"
            >
                Buy Toast
            </button>
            <button
                onClick={() => toast({ type: 'WATCHLIST', title: 'GSAT added to watchlist', message: 'Price alert set at $1.50' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-gold hover:border-gold cursor-pointer"
            >
                Watchlist Toast
            </button>
            <button
                onClick={() => toast({ type: 'INFO', title: 'Market Update', message: 'NYSE opens in 15 minutes' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-info hover:border-info cursor-pointer"
            >
                Info Toast
            </button>
            <button
                onClick={() => toast({ type: 'ERROR', title: 'Connection Lost', message: 'Polygon feed disconnected — retrying...' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-negative hover:border-negative cursor-pointer"
            >
                Error Toast
            </button>
            <button
                onClick={() => toast({ type: 'PUMP_ALERT', title: '⚠ PUMP DETECTED — PHUN', message: 'Prob 82%, Vol 12.5x — Requires manual dismiss' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-signal-pump hover:border-signal-pump cursor-pointer"
            >
                Pump Alert
            </button>
            <button
                onClick={() => toast({ type: 'SYSTEM_HALT', title: '⏸ SYSTEM HALT', message: 'Risk engine triggered — all trading paused' })}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-bg-elevated border border-border text-negative hover:border-negative cursor-pointer"
            >
                System Halt
            </button>
        </div>
    );
}

function DesignSystemContent() {
    return (
        <LayoutA>
            <PageHeader title="Design System" subtitle="Component Library Preview" liveIndicator />

            <div className="space-y-12 mt-6">
                {/* ---- Signal Badges ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Signal Badges</h2>
                    <div className="space-y-3">
                        {(['sm', 'md', 'lg'] as const).map((size) => (
                            <div key={size} className="flex flex-wrap items-center gap-2">
                                <span className="text-text-muted text-xs w-8">{size}</span>
                                {SIGNAL_LEVELS.map((level) => (
                                    <SignalBadge key={level} level={level} score={Math.floor(Math.random() * 100)} size={size} />
                                ))}
                            </div>
                        ))}
                        <div className="flex items-center gap-2 mt-2">
                            <span className="text-text-muted text-xs w-8">anim</span>
                            <SignalBadge level="STRONG_BUY" score={95} size="lg" animate />
                            <SignalBadge level="PUMP" score={40} size="lg" animate />
                        </div>
                    </div>
                </section>

                {/* ---- Price Cells ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Price Cells</h2>
                    <div className="flex items-center gap-6">
                        <div>
                            <span className="text-text-muted text-xs block mb-1">Normal</span>
                            <PriceCell value={1.85} />
                        </div>
                        <div>
                            <span className="text-text-muted text-xs block mb-1">Up</span>
                            <PriceCell value={0.15} prevValue={0.12} />
                        </div>
                        <div>
                            <span className="text-text-muted text-xs block mb-1">Down</span>
                            <PriceCell value={0.08} prevValue={0.12} />
                        </div>
                        <div>
                            <span className="text-text-muted text-xs block mb-1">Loading</span>
                            <PriceCell value={0} isLoading />
                        </div>
                    </div>
                </section>

                {/* ---- KPI Cards ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">KPI Cards</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <KpiCard
                            label="Portfolio Value"
                            value="$12,847"
                            change={{ absolute: 342.50, percent: 2.74 }}
                            secondary={[
                                { label: 'Positions', value: '8' },
                                { label: 'Win Rate', value: '72%' },
                            ]}
                            isLive
                            onClick={() => { }}
                        />
                        <KpiCard
                            label="Day P&L"
                            value="$+342.50"
                            valueColor="#00C875"
                            change={{ absolute: 342.50, percent: 2.74 }}
                            secondary={[
                                { label: 'Realized', value: '$180' },
                                { label: 'Unrealized', value: '$162' },
                            ]}
                        />
                        <KpiCard
                            label="Active Signals"
                            value="14"
                            change={{ absolute: -2, percent: -12.5 }}
                            secondary={[
                                { label: 'Strong Buy', value: '3' },
                                { label: 'Pump Risk', value: '2' },
                            ]}
                        />
                        <KpiCard label="Loading State" value="—" isLoading />
                    </div>
                </section>

                {/* ---- Pump Bars ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Pump Bars</h2>
                    <div className="flex flex-wrap items-end gap-6">
                        {[0.05, 0.15, 0.25, 0.42, 0.58, 0.65, 0.78, 0.92].map((p) => (
                            <div key={p} className="flex flex-col items-start gap-1">
                                <span className="text-text-faint text-[10px]">{(p * 100).toFixed(0)}%</span>
                                <PumpBar probability={p} />
                            </div>
                        ))}
                    </div>
                </section>

                {/* ---- Sparklines ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Sparklines</h2>
                    <div className="flex items-center gap-6">
                        {(['up', 'down', 'flat', 'spike'] as const).map((t) => (
                            <div key={t} className="flex flex-col items-center gap-1">
                                <span className="text-text-faint text-[10px]">{t}</span>
                                <Sparkline data={MOCK_TICKERS[t === 'up' ? 0 : t === 'down' ? 15 : t === 'spike' ? 18 : 10].sparklineData!} trend={t} />
                            </div>
                        ))}
                    </div>
                </section>

                {/* ---- Skeletons ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Skeletons</h2>
                    <div className="flex items-center gap-4">
                        <Skeleton width="200px" height="16px" variant="text" />
                        <Skeleton width="100px" height="40px" variant="rect" />
                        <Skeleton width="40px" height="40px" variant="circle" />
                    </div>
                </section>

                {/* ---- Toasts ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Toast System</h2>
                    <ToastDemo />
                </section>

                {/* ---- Ticker Rows ---- */}
                <section>
                    <h2 className="font-display text-xl text-text-primary mb-4">Ticker Rows ({MOCK_TICKERS.length} tickers)</h2>

                    {/* Header */}
                    <div className="flex items-center gap-0 h-9 border-b border-border text-[11px] uppercase tracking-wider text-text-faint font-semibold bg-bg-surface">
                        <div className="w-[100px] px-2 shrink-0">Signal</div>
                        <div className="w-[80px] shrink-0 px-1">Ticker</div>
                        <div className="w-[160px] shrink-0 px-1">Company</div>
                        <div className="w-[80px] shrink-0 px-1">Price</div>
                        <div className="w-[80px] shrink-0 px-1">Change</div>
                        <div className="w-[80px] shrink-0 px-1">Volume</div>
                        <div className="w-[70px] shrink-0 px-1">Vol Ratio</div>
                        <div className="w-[70px] shrink-0 px-1">Sentiment</div>
                        <div className="w-[70px] shrink-0 px-1">Pump</div>
                        <div className="w-[50px] shrink-0 px-1 text-center">Score</div>
                        <div className="w-[50px] shrink-0 px-1">Age</div>
                        <div className="w-[64px] shrink-0 px-1">Trend</div>
                        <div className="w-[80px] shrink-0 px-1">Actions</div>
                    </div>

                    {/* Rows */}
                    <div className="border border-border rounded-b-lg overflow-hidden">
                        {MOCK_TICKERS.map((ticker, i) => (
                            <TickerRow
                                key={ticker.symbol}
                                data={ticker}
                                isSelected={i === 2}
                                onDetailOpen={() => { }}
                                onWatchlistToggle={() => { }}
                            />
                        ))}
                    </div>
                </section>
            </div>
        </LayoutA>
    );
}

export default function DesignSystemPage() {
    return (
        <ToastProvider>
            <DesignSystemContent />
        </ToastProvider>
    );
}
