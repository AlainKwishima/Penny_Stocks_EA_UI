'use client';

import { useState } from 'react';
import Link from 'next/link';
import LayoutB from '@/components/psaa/layouts/LayoutB';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { PriceCell, SignalBadge } from '@/components/psaa/ui';
import { useHalt } from '@/components/psaa/shell/HaltContext';
import { type OpenPosition } from '@/lib/psaa/portfolio-data';
import { LIVE_POSITIONS } from '@/lib/psaa/live-paper-pipeline-sentiment-data';

/* ====================================================================== */
/*  PositionsTable (Adapted for Live/Paper)                                */
/* ====================================================================== */
const COL_HEADERS = [
    'TICKER', 'ENTRY $', 'CURRENT', 'SHARES', 'VALUE',
    'UNREALIZED P&L', '% PORTFOLIO', 'STOP LOSS', 'TARGET 1',
    'SIGNAL', 'HOLD', 'ACTIONS',
];

function PositionsTable({
    positions,
    isHalted,
}: {
    positions: OpenPosition[];
    isHalted: boolean;
}) {
    return (
        <div className="relative">
            {isHalted && (
                <div className="absolute inset-0 z-10 bg-bg-dark/60 backdrop-blur-[1px] flex items-center justify-center rounded-lg border border-negative/50">
                    <div className="bg-negative/20 text-negative border border-negative px-6 py-3 rounded-lg font-bold text-lg animate-pulse tracking-wide">
                        ⏸ TRADING HALTED
                    </div>
                </div>
            )}

            <div className="overflow-x-auto border border-border rounded-lg">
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

                    return (
                        <div key={pos.symbol} className={rowClass}>
                            <div className="w-[80px] shrink-0 px-2">
                                <Link href={`/stocks/${pos.symbol}`} className="text-gold font-bold hover:underline">
                                    ${pos.symbol}
                                </Link>
                            </div>
                            <div className="w-[75px] shrink-0 px-2 tabular text-text-secondary">${pos.entry.toFixed(2)}</div>
                            <div className="w-[80px] shrink-0 px-2"><PriceCell value={pos.current} prevValue={pos.entry} /></div>
                            <div className="w-[70px] shrink-0 px-2 tabular text-text-primary">{pos.shares.toLocaleString()}</div>
                            <div className="w-[80px] shrink-0 px-2 tabular text-text-primary">${pos.value.toLocaleString()}</div>
                            <div className={`w-[140px] shrink-0 px-2 tabular font-bold ${pos.unrealizedPnl >= 0 ? 'text-positive' : 'text-negative'}`}>
                                {pos.unrealizedPnl >= 0 ? '+' : ''}${pos.unrealizedPnl.toFixed(2)}
                            </div>
                            <div className="w-[120px] shrink-0 px-2 flex items-center gap-2">
                                <div className="w-[60px] h-1 rounded bg-border overflow-hidden">
                                    <div className="h-full bg-gold rounded" style={{ width: `${Math.min(pos.pctPortfolio * 10, 100)}%` }} />
                                </div>
                                <span className="tabular text-text-secondary text-xs">{pos.pctPortfolio.toFixed(1)}%</span>
                            </div>
                            <div className="w-[100px] shrink-0 px-2">
                                <span className={`tabular text-negative ${pos.nearStop ? 'animate-pulse' : ''}`}>${pos.stopLoss.toFixed(2)}</span>
                                <span className="text-xs text-negative/70 ml-1">-{stopDist}%</span>
                            </div>
                            <div className="w-[100px] shrink-0 px-2">
                                {pos.targetHit ? (
                                    <span className="text-[10px] font-bold bg-positive/20 text-positive px-1.5 py-0.5 rounded">TARGET HIT</span>
                                ) : (
                                    <><span className="tabular text-positive">${pos.target1.toFixed(2)}</span><span className="text-xs text-positive/70 ml-1">+{targetDist}%</span></>
                                )}
                            </div>
                            <div className="w-[110px] shrink-0 px-2">
                                <SignalBadge level={pos.signalLevel as any} size="sm" />
                            </div>
                            <div className="w-[80px] shrink-0 px-2 text-text-secondary text-sm tabular">
                                {pos.holdTime}
                                {pos.aged && <span className="ml-1 text-[10px] bg-warning/20 text-warning px-1 py-0.5 rounded font-semibold">AGING</span>}
                            </div>
                            <div className="w-[120px] shrink-0 px-2 flex items-center gap-2">
                                <button className="text-text-muted hover:text-negative text-xs font-medium cursor-pointer transition-colors">Close</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  ExecuteTradePanel                                                      */
/* ====================================================================== */
function ExecuteTradePanel({ isHalted }: { isHalted: boolean }) {
    const [ticker, setTicker] = useState('');
    const [shares, setShares] = useState(10);
    const [orderType, setOrderType] = useState('Limit');
    const [limitPrice, setLimitPrice] = useState('25.50');
    const [stopLoss, setStopLoss] = useState('23.46');
    const [target1, setTarget1] = useState('29.32');

    const inputClass = 'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none tabular placeholder:text-text-muted/50';
    const selectClass = 'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none cursor-pointer';
    const labelClass = 'text-text-muted text-xs uppercase block mb-1';

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-5">
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider border-b border-border pb-3 mb-4">
                Execute Trade
            </h3>

            <div className="space-y-4 mb-5">
                <div>
                    <label className={labelClass}>Ticker</label>
                    <input
                        type="text"
                        value={ticker}
                        onChange={(e) => setTicker(e.target.value.toUpperCase())}
                        placeholder="$AAPL"
                        className={inputClass}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className={labelClass}>Shares</label>
                        <input type="number" min={1} value={shares} onChange={(e) => setShares(Number(e.target.value))} className={inputClass} />
                    </div>
                    <div>
                        <label className={labelClass}>Order Type</label>
                        <select value={orderType} onChange={(e) => setOrderType(e.target.value)} className={selectClass}>
                            <option value="Limit">Limit</option>
                            <option value="Market">Market (Not Rec.)</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Limit Price</label>
                    <input type="number" step="0.01" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} className={inputClass} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className={labelClass}>Stop Loss</label>
                        <input type="number" step="0.01" value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label className={labelClass}>Target 1</label>
                        <input type="number" step="0.01" value={target1} onChange={(e) => setTarget1(e.target.value)} className={inputClass} />
                    </div>
                </div>
            </div>

            {/* Pre-trade checks */}
            <div className="mb-5 space-y-1 bg-bg-elevated/50 p-3 rounded border border-border">
                {['Market hours', 'Halt status', 'Position limit', 'Risk check', 'Buying power'].map((check) => (
                    <div key={check} className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary">{check}</span>
                        <span className="text-positive font-bold">✓ OK</span>
                    </div>
                ))}
            </div>

            <div className="relative group">
                <button
                    disabled
                    className={`w-full py-3 rounded font-bold text-sm transition-all cursor-not-allowed ${isHalted ? 'bg-negative/20 text-negative' : 'bg-positive/30 text-dark opacity-50'}`}
                >
                    {isHalted ? 'HALTED' : '▶ Execute Trade'}
                </button>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-bg-dark text-text-muted text-[10px] px-2 py-1 rounded whitespace-nowrap border border-border z-10">
                    {isHalted ? 'Trading halted — resume trading first' : 'Backend connection required'}
                </div>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function LiveTradingPage() {
    const { isHalted } = useHalt();

    return (
        <>
            <div className="px-6 pt-6">
                <PageHeader title="LIVE TRADING" subtitle="Direct market access & execution" />
                <div className="bg-warning/10 border border-warning/30 rounded-lg px-6 py-3 mt-4 mb-2 flex items-center justify-between">
                    <span className="text-warning font-medium text-sm flex items-center gap-2">
                        <span className="text-lg">⚠</span> Live trading integration requires broker API connection (IBKR or Alpaca). All actions below are UI-only until backend is connected.
                    </span>
                    <a href="#" className="text-gold text-sm hover:underline shrink-0">Learn More</a>
                </div>
            </div>

            <LayoutB
                left={
                    <div className="flex flex-col h-full gap-4 pt-4 px-2">
                        <h2 className="text-text-primary font-display text-xl tracking-tight">LIVE POSITIONS</h2>
                        <PositionsTable positions={LIVE_POSITIONS} isHalted={isHalted} />
                    </div>
                }
                right={
                    <div className="pt-4">
                        <ExecuteTradePanel isHalted={isHalted} />
                    </div>
                }
                rightWidth="320px"
            />
        </>
    );
}
