'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import LayoutB from '@/components/psaa/layouts/LayoutB';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { PriceCell, SignalBadge, EmptyState } from '@/components/psaa/ui';
import { useToast } from '@/components/psaa/ui/ToastProvider';
import {
    PORTFOLIO_SUMMARY,
    MOCK_POSITIONS,
    type OpenPosition,
} from '@/lib/psaa/portfolio-data';
import { useAppState } from '@/lib/psaa/store/appStore';

/* ====================================================================== */
/*  PortfolioSummaryBar                                                    */
/* ====================================================================== */
function PortfolioSummaryBar() {
    const { portfolio: s, isHalted } = useAppState();
    const divider = <span className="text-border mx-2">|</span>;

    return (
        <div className="bg-bg-elevated border-b border-border px-6 py-3 flex flex-wrap items-center gap-y-1 text-sm tabular">
            {/* Group 1 */}
            <span className="text-text-primary font-semibold">Portfolio: ${s.portfolioValue.toLocaleString()}</span>
            {divider}
            <span className="text-text-secondary">Invested: ${s.invested.toLocaleString()} ({s.investedPct}%)</span>
            {divider}
            <span className="text-text-secondary">Cash: ${s.cash.toLocaleString()} ({s.cashPct}%)</span>
            {divider}

            {/* Group 2 */}
            <span className={s.unrealizedPnl >= 0 ? 'text-positive font-semibold' : 'text-negative font-semibold'}>
                Unrealized P&L: {s.unrealizedPnl >= 0 ? '+' : ''}${s.unrealizedPnl.toLocaleString()} ({s.unrealizedPnl >= 0 ? '+' : ''}{s.unrealizedPnlPct}%)
            </span>
            {divider}
            <span className="text-text-secondary">Today Realized: ${s.todayRealized}</span>
            {divider}
            <span className={s.allTimePnl >= 0 ? 'text-positive' : 'text-negative'}>
                All-time: {s.allTimePnl >= 0 ? '+' : ''}${s.allTimePnl.toLocaleString()}
            </span>
            {divider}

            {/* Group 3 */}
            <span className="text-text-secondary">Drawdown: {s.drawdown}%</span>
            {divider}
            <span className="text-text-secondary">Daily Loss: {s.dailyLoss}%</span>
            {divider}
            {isHalted ? (
                <span className="text-negative animate-pulse font-semibold">Status: ⏸ HALTED</span>
            ) : (
                <span className="text-positive font-semibold">Status: ● NORMAL</span>
            )}
        </div>
    );
}

/* ====================================================================== */
/*  ClosePositionModal                                                     */
/* ====================================================================== */
function ClosePositionModal({
    position,
    onClose,
    onConfirm,
}: {
    position: OpenPosition;
    onClose: () => void;
    onConfirm: (symbol: string) => void;
}) {
    const [qty, setQty] = useState<'all' | 'half' | 'custom'>('all');
    const [customQty, setCustomQty] = useState(position.shares);
    const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');

    const closePnl = position.unrealizedPnl;
    const closePnlPct = position.unrealizedPnlPct;

    return (
        <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
            <div
                className="bg-bg-surface border border-negative rounded-lg w-full max-w-md shadow-xl overflow-hidden animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-border bg-negative/5">
                    <h2 className="text-lg font-bold font-display uppercase tracking-wide text-negative flex items-center gap-2">
                        <span>✖</span> CLOSE POSITION — ${position.symbol}
                    </h2>
                </div>

                {/* Stats grid */}
                <div className="px-6 py-4 grid grid-cols-2 gap-4 border-b border-border bg-bg-elevated/20">
                    <div>
                        <div className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Shares</div>
                        <div className="tabular text-text-primary font-medium">{position.shares.toLocaleString()}</div>
                    </div>
                    <div>
                        <div className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Entry</div>
                        <div className="tabular text-text-secondary">${position.entry.toFixed(2)}</div>
                    </div>
                    <div>
                        <div className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Current</div>
                        <div className="tabular text-text-primary font-bold text-gold">${position.current.toFixed(2)}</div>
                    </div>
                    <div>
                        <div className="text-text-muted text-[10px] uppercase font-bold tracking-wider">P&L if closed</div>
                        <div className={`tabular font-bold ${closePnl >= 0 ? 'text-positive' : 'text-negative'}`}>
                            {closePnl >= 0 ? '+' : ''}${closePnl.toFixed(2)} ({closePnlPct >= 0 ? '+' : ''}{closePnlPct.toFixed(1)}%)
                        </div>
                    </div>
                </div>

                {/* Signal warning */}
                {position.compositeScore > 70 && (
                    <div className="px-6 py-2 text-[11px] font-bold text-warning border-b border-border bg-warning/5 uppercase tracking-tight">
                        ⚠ WARNING: High Confidence Signal ({position.signalLevel.replace('_', ' ')}) still active.
                    </div>
                )}

                {/* Close quantity */}
                <div className="px-6 py-5 border-b border-border">
                    <div className="text-text-muted text-[10px] uppercase font-bold tracking-wider mb-3">Close Quantity</div>
                    <div className="space-y-3">
                        {(['all', 'half', 'custom'] as const).map((opt) => (
                            <label key={opt} className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${qty === opt ? 'border-gold bg-gold/5' : 'border-border bg-bg-elevated/30 hover:border-border-hover'}`}>
                                <input
                                    type="radio"
                                    name="closeQty"
                                    checked={qty === opt}
                                    onChange={() => setQty(opt)}
                                    className="accent-gold w-4 h-4"
                                />
                                <div className="flex-1">
                                    <div className="text-sm font-bold text-text-primary capitalize">
                                        {opt === 'all' ? 'Entire Position' : opt === 'half' ? '50% Trim' : 'Custom Amount'}
                                    </div>
                                    <div className="text-xs text-text-muted">
                                        {opt === 'all' && `${position.shares} shares — Full Exit`}
                                        {opt === 'half' && `${Math.floor(position.shares / 2)} shares — Partial Trim`}
                                        {opt === 'custom' && 'Specify exact share count'}
                                    </div>
                                </div>
                                {opt === 'custom' && (
                                    <input
                                        type="number"
                                        min={1}
                                        max={position.shares}
                                        value={customQty}
                                        onChange={(e) => setCustomQty(Number(e.target.value))}
                                        disabled={qty !== 'custom'}
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-24 px-3 py-1.5 bg-bg-dark border border-border rounded text-text-primary tabular text-sm focus:border-gold focus:outline-none"
                                    />
                                )}
                            </label>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-bg-elevated/30">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-text-muted text-sm font-semibold hover:text-text-primary cursor-pointer transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(position.symbol)}
                        className="px-8 py-2 bg-negative text-white text-sm font-bold rounded shadow-lg hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-2"
                    >
                        <span>✖</span> CLOSE POSITION
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  PositionsTable                                                         */
/* ====================================================================== */
const COL_HEADERS = [
    'TICKER', 'ENTRY $', 'CURRENT', 'SHARES', 'VALUE',
    'UNREALIZED P&L', '% PORTFOLIO', 'STOP LOSS', 'TARGET 1',
    'SIGNAL', 'HOLD', 'ACTIONS',
];

function PositionsTable({
    positions,
    onClosePosition,
    livePrices,
}: {
    positions: OpenPosition[];
    onClosePosition: (p: OpenPosition) => void;
    livePrices: Record<string, number>;
}) {
    return (
        <div>
            <PageHeader
                title="OPEN POSITIONS"
                subtitle={`${positions.length} active`}
                actions={
                    <button
                        disabled
                        className="px-4 py-1.5 text-sm font-medium bg-negative/20 text-negative rounded cursor-not-allowed opacity-50"
                    >
                        Close All
                    </button>
                }
            />

            <div className="overflow-x-auto">
                {/* Header row */}
                <div className="flex items-center gap-0 h-9 border-b border-border text-[11px] uppercase tracking-wider text-text-muted font-semibold bg-bg-elevated px-2 min-w-[1200px]">
                    {COL_HEADERS.map((h) => (
                        <div
                            key={h}
                            className={`shrink-0 px-2 ${h === 'TICKER' ? 'w-[80px]' : ''
                                }${h === 'ENTRY $' ? 'w-[75px]' : ''
                                }${h === 'CURRENT' ? 'w-[80px]' : ''
                                }${h === 'SHARES' ? 'w-[70px]' : ''
                                }${h === 'VALUE' ? 'w-[80px]' : ''
                                }${h === 'UNREALIZED P&L' ? 'w-[140px]' : ''
                                }${h === '% PORTFOLIO' ? 'w-[120px]' : ''
                                }${h === 'STOP LOSS' ? 'w-[100px]' : ''
                                }${h === 'TARGET 1' ? 'w-[100px]' : ''
                                }${h === 'SIGNAL' ? 'w-[110px]' : ''
                                }${h === 'HOLD' ? 'w-[80px]' : ''
                                }${h === 'ACTIONS' ? 'w-[120px]' : ''
                                }`}
                        >
                            {h}
                        </div>
                    ))}
                </div>

                {/* Rows */}
                {positions.map((pos) => {
                    const stopDist = ((pos.current - pos.stopLoss) / pos.current * 100).toFixed(1);
                    const targetDist = ((pos.target1 - pos.current) / pos.current * 100).toFixed(1);

                    let rowClass = 'flex items-center h-12 border-b border-border hover:bg-bg-elevated/50 transition-colors px-2 min-w-[1200px]';
                    if (pos.nearStop) rowClass += ' bg-negative/5 border-l-4 border-l-negative';
                    else if (pos.targetHit) rowClass += ' bg-positive/10 animate-[flash_0.6s_2]';
                    else if (pos.pumpElevated) rowClass += ' border-l-2 border-l-signal-pump/50';

                    const currentPrice = livePrices[pos.symbol] || pos.current;

                    return (
                        <div key={pos.symbol} className={rowClass}>
                            {/* TICKER */}
                            <div className="w-[80px] shrink-0 px-2">
                                <Link href={`/stocks/${pos.symbol}`} className="text-gold font-bold hover:underline">
                                    ${pos.symbol}
                                </Link>
                            </div>

                            {/* ENTRY */}
                            <div className="w-[75px] shrink-0 px-2 tabular text-text-secondary">
                                ${pos.entry.toFixed(2)}
                            </div>

                            {/* CURRENT */}
                            <div className="w-[80px] shrink-0 px-2">
                                <PriceCell value={currentPrice} prevValue={pos.entry} />
                            </div>

                            {/* SHARES */}
                            <div className="w-[70px] shrink-0 px-2 tabular text-text-primary">
                                {pos.shares.toLocaleString()}
                            </div>

                            {/* VALUE */}
                            <div className="w-[80px] shrink-0 px-2 tabular text-text-primary">
                                ${pos.value.toLocaleString()}
                            </div>

                            {/* UNREALIZED P&L */}
                            <div className={`w-[140px] shrink-0 px-2 tabular font-bold ${pos.unrealizedPnl >= 0 ? 'text-positive' : 'text-negative'}`}>
                                {pos.unrealizedPnl >= 0 ? '+' : ''}${pos.unrealizedPnl.toFixed(2)} ({pos.unrealizedPnlPct >= 0 ? '+' : ''}{pos.unrealizedPnlPct.toFixed(1)}%)
                            </div>

                            {/* % PORTFOLIO */}
                            <div className="w-[120px] shrink-0 px-2 flex items-center gap-2">
                                <div className="w-[60px] h-1 rounded bg-border overflow-hidden">
                                    <div
                                        className="h-full bg-gold rounded"
                                        style={{ width: `${Math.min(pos.pctPortfolio * 10, 100)}%` }}
                                    />
                                </div>
                                <span className="tabular text-text-secondary text-xs">
                                    {pos.pctPortfolio.toFixed(1)}%
                                </span>
                            </div>

                            {/* STOP LOSS */}
                            <div className="w-[100px] shrink-0 px-2">
                                <span className={`tabular text-negative ${pos.nearStop ? 'animate-pulse' : ''}`}>
                                    ${pos.stopLoss.toFixed(2)}
                                </span>
                                <span className="text-xs text-negative/70 ml-1">-{stopDist}%</span>
                            </div>

                            {/* TARGET 1 */}
                            <div className="w-[100px] shrink-0 px-2">
                                {pos.targetHit ? (
                                    <span className="text-[10px] font-bold bg-positive/20 text-positive px-1.5 py-0.5 rounded">
                                        TARGET HIT
                                    </span>
                                ) : (
                                    <>
                                        <span className="tabular text-positive">${pos.target1.toFixed(2)}</span>
                                        <span className="text-xs text-positive/70 ml-1">+{targetDist}%</span>
                                    </>
                                )}
                            </div>

                            {/* SIGNAL */}
                            <div className="w-[110px] shrink-0 px-2">
                                <SignalBadge level={pos.signalLevel} score={pos.compositeScore} size="sm" />
                            </div>

                            {/* HOLD */}
                            <div className="w-[80px] shrink-0 px-2 text-text-secondary text-sm tabular">
                                {pos.holdTime}
                                {pos.aged && (
                                    <span className="ml-1 text-[10px] bg-warning/20 text-warning px-1 py-0.5 rounded font-semibold">
                                        AGING
                                    </span>
                                )}
                            </div>

                            {/* ACTIONS */}
                            <div className="w-[120px] shrink-0 px-2 flex items-center gap-2">
                                <button
                                    onClick={() => onClosePosition(pos)}
                                    className="text-text-muted hover:text-negative text-xs font-medium cursor-pointer transition-colors"
                                >
                                    Close
                                </button>
                                <Link
                                    href={`/stocks/${pos.symbol}`}
                                    className="text-text-muted hover:text-gold text-xs cursor-pointer transition-colors"
                                >
                                    ▶ Chart
                                </Link>
                            </div>
                        </div>
                    );
                })}

                {positions.length === 0 && (
                    <EmptyState
                        title="No positions active"
                        description="Your portfolio is currently all cash. Browse the live feed to find high-probability setups."
                        action={
                            <Link href="/signals" className="px-6 py-2 bg-gold text-bg-dark rounded font-bold hover:brightness-110 transition-all uppercase text-xs tracking-wider">
                                Find Opportunities
                            </Link>
                        }
                    />
                )}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Right Panel — Position Detail (empty state for now)                    */
/* ====================================================================== */
function RightPanel({ count }: { count: number }) {
    const { portfolio, isHalted } = useAppState();
    return (
        <div className="space-y-4">
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold">
                Quick Stats
            </h3>
            <div className="space-y-3">
                <div className="bg-bg-surface rounded-lg p-4 border border-border">
                    <div className="text-text-muted text-xs uppercase">Active Positions</div>
                    <div className="font-display text-3xl text-gold font-bold">{count}</div>
                </div>
                <div className="bg-bg-surface rounded-lg p-4 border border-border">
                    <div className="text-text-muted text-xs uppercase">Total Invested</div>
                    <div className="font-display text-2xl text-text-primary font-bold">
                        ${portfolio.invested.toLocaleString()}
                    </div>
                </div>
                <div className="bg-bg-surface rounded-lg p-4 border border-border">
                    <div className="text-text-muted text-xs uppercase">Day&apos;s P&L</div>
                    <div className="font-display text-2xl text-positive font-bold">
                        +${portfolio.unrealizedPnl.toLocaleString()}
                    </div>
                </div>
                <div className="bg-bg-surface rounded-lg p-4 border border-border">
                    <div className="text-text-muted text-xs uppercase">Risk Status</div>
                    <div className={`font-display text-xl font-bold ${isHalted ? 'text-negative' : 'text-positive'}`}>
                        {isHalted ? '⏸ HALTED' : '● NORMAL'}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function PortfolioPage() {
    const [positions, setPositions] = useState(MOCK_POSITIONS);
    const [closingPosition, setClosingPosition] = useState<OpenPosition | null>(null);
    const { toast } = useToast();
    const { livePrices } = useAppState();

    const handleConfirmClose = (symbol: string) => {
        setPositions((prev) => prev.filter((p) => p.symbol !== symbol));
        setClosingPosition(null);
        toast({ type: 'INFO', title: 'Position Closed', message: `Position $${symbol} closed successfully` });
    };

    const leftContent = useMemo(() => (
        <div className="flex flex-col h-full">
            <PortfolioSummaryBar />
            <PositionsTable
                positions={positions}
                onClosePosition={setClosingPosition}
                livePrices={livePrices}
            />
        </div>
    ), [positions]);

    return (
        <>
            <LayoutB
                left={leftContent}
                right={<RightPanel count={positions.length} />}
                rightWidth="280px"
            />
            {closingPosition && (
                <ClosePositionModal
                    position={closingPosition}
                    onClose={() => setClosingPosition(null)}
                    onConfirm={handleConfirmClose}
                />
            )}
        </>
    );
}
