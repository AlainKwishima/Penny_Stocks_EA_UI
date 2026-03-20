'use client';

import { useState } from 'react';
import Link from 'next/link';
import LayoutB from '@/components/psaa/layouts/LayoutB';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { PriceCell, SignalBadge } from '@/components/psaa/ui';
import { useToast } from '@/components/psaa/ui/ToastProvider';
import { type OpenPosition } from '@/lib/psaa/portfolio-data';
import { PAPER_POSITIONS } from '@/lib/psaa/live-paper-pipeline-sentiment-data';

/* ====================================================================== */
/*  PositionsTable (Adapted for Paper)                                     */
/* ====================================================================== */
const COL_HEADERS = [
    'TICKER', 'ENTRY $', 'CURRENT', 'SHARES', 'VALUE (Paper)',
    'UNREALIZED P&L (Paper)', '% PORTFOLIO', 'STOP LOSS', 'TARGET 1',
    'SIGNAL', 'HOLD', 'ACTIONS',
];

function PositionsTable({
    positions,
    onClosePosition,
}: {
    positions: OpenPosition[];
    onClosePosition: (p: OpenPosition) => void;
}) {
    return (
        <div className="overflow-x-auto border border-border rounded-lg">
            <div className="flex items-center gap-0 h-9 border-b border-border text-[11px] uppercase tracking-wider text-text-muted font-semibold bg-bg-elevated px-2 min-w-[1200px]">
                {COL_HEADERS.map((h) => (
                    <div
                        key={h}
                        className={`shrink-0 px-2 ${h === 'TICKER' ? 'w-[80px]' : ''
                            }${h === 'ENTRY $' ? 'w-[75px]' : ''
                            }${h === 'CURRENT' ? 'w-[80px]' : ''
                            }${h === 'SHARES' ? 'w-[70px]' : ''
                            }${h === 'VALUE (Paper)' ? 'w-[100px]' : ''
                            }${h === 'UNREALIZED P&L (Paper)' ? 'w-[160px]' : ''
                            }${h === '% PORTFOLIO' ? 'w-[120px]' : ''
                            }${h === 'STOP LOSS' ? 'w-[100px]' : ''
                            }${h === 'TARGET 1' ? 'w-[100px]' : ''
                            }${h === 'SIGNAL' ? 'w-[110px]' : ''
                            }${h === 'HOLD' ? 'w-[80px]' : ''
                            }${h === 'ACTIONS' ? 'w-[100px]' : ''
                            }`}
                    >
                        {h}
                    </div>
                ))}
            </div>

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
                        <div className="w-[100px] shrink-0 px-2 tabular text-text-primary">${pos.value.toLocaleString()}</div>
                        <div className={`w-[160px] shrink-0 px-2 tabular font-bold ${pos.unrealizedPnl >= 0 ? 'text-positive' : 'text-negative'}`}>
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
                        </div>
                        <div className="w-[100px] shrink-0 px-2 flex items-center gap-2">
                            <button
                                onClick={() => onClosePosition(pos)}
                                className="text-text-muted hover:text-negative text-xs font-medium cursor-pointer transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

/* ====================================================================== */
/*  ExecutePaperTradePanel                                                 */
/* ====================================================================== */
function ExecutePaperTradePanel({ onExecute }: { onExecute: (ticker: string, shares: number) => void }) {
    const [ticker, setTicker] = useState('CRWD');
    const [shares, setShares] = useState(50);
    const [orderType, setOrderType] = useState('Market');
    const [limitPrice, setLimitPrice] = useState('310.45');
    const [stopLoss, setStopLoss] = useState('285.00');
    const [target1, setTarget1] = useState('340.00');

    const inputClass = 'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none tabular placeholder:text-text-muted/50';
    const selectClass = 'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none cursor-pointer';
    const labelClass = 'text-text-muted text-xs uppercase block mb-1';

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-5">
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider border-b border-border pb-3 mb-4">
                Execute Paper Trade
            </h3>

            <div className="space-y-4 mb-5">
                <div>
                    <label className={labelClass}>Ticker</label>
                    <input type="text" value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase())} placeholder="$AAPL" className={inputClass} />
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
                            <option value="Market">Market</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className={labelClass}>Limit Price</label>
                    <input type="number" step="0.01" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} className={inputClass} disabled={orderType === 'Market'} />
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

            <div className="mb-5 space-y-1 bg-bg-elevated/50 p-3 rounded border border-border">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Simulated Fill Model</span>
                    <span className="text-info font-bold">+1.5% slippage</span>
                </div>
            </div>

            <button
                onClick={() => onExecute(ticker, shares)}
                className="w-full py-3 bg-positive text-dark rounded font-bold text-sm cursor-pointer hover:opacity-90 transition-opacity"
            >
                ▶ Confirm Paper Trade
            </button>
        </div>
    );
}

/* ====================================================================== */
/*  ConfirmCloseModal                                                      */
/* ====================================================================== */
function ConfirmCloseModal({
    position,
    onClose,
    onConfirm,
}: {
    position: OpenPosition;
    onClose: () => void;
    onConfirm: (symbol: string) => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
            <div className="bg-bg-surface border border-border rounded-lg w-full max-w-sm shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="px-6 py-4 border-b border-border">
                    <h2 className="text-lg font-semibold text-text-primary">Close Paper Position</h2>
                </div>
                <div className="px-6 py-5">
                    <p className="text-sm text-text-secondary mb-3">
                        Are you sure you want to close your paper position of {position.shares} shares in ${position.symbol}?
                    </p>
                    <p className="text-xs text-text-muted">Simulated fill will occur instantly at market price.</p>
                </div>
                <div className="px-6 py-4 border-t border-border flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-text-muted text-sm hover:text-text-primary cursor-pointer">Cancel</button>
                    <button onClick={() => onConfirm(position.symbol)} className="px-5 py-2 bg-negative text-white text-sm font-semibold rounded cursor-pointer hover:opacity-90">
                        ✓ Close Position
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function PaperTradingPage() {
    const { toast } = useToast();
    const [positions, setPositions] = useState(PAPER_POSITIONS);
    const [closingPosition, setClosingPosition] = useState<OpenPosition | null>(null);

    const handleExecute = (symbol: string, shares: number) => {
        const newPos: OpenPosition = {
            symbol,
            companyName: 'New Paper Position',
            entry: 310.45,
            current: 310.45,
            shares,
            value: 310.45 * shares,
            unrealizedPnl: 0,
            unrealizedPnlPct: 0,
            pctPortfolio: 3.5,
            stopLoss: 285.00,
            target1: 340.00,
            signalLevel: 'BUY',
            compositeScore: 75,
            holdTime: '0d',
            holdMinutes: 0,
            pumpProbability: 0.1,
            nearStop: false,
            targetHit: false,
            pumpElevated: false,
            aged: false,
        };
        setPositions((prev) => [newPos, ...prev]);
        toast({ type: 'INFO', title: 'Paper Trade Executed', message: `Simulated fill: ${shares} shares of $${symbol}` });
    };

    const handleConfirmClose = (symbol: string) => {
        setPositions((prev) => prev.filter((p) => p.symbol !== symbol));
        setClosingPosition(null);
        toast({ type: 'INFO', title: 'Position Closed', message: 'Paper position closed successfully' });
    };

    return (
        <>
            <div className="px-6 pt-6">
                <PageHeader title="PAPER TRADING" subtitle="Strategy simulation & paper portfolio" />
                <div className="bg-info/10 border border-info/30 rounded-lg px-6 py-3 mt-4 mb-3 flex items-center text-info font-medium text-sm gap-2">
                    <span>⏸ Paper Trading Mode — No real capital at risk. Simulated fills with 1.5% slippage model.</span>
                </div>
                <div className="flex gap-4 mb-2">
                    <span className="bg-bg-elevated px-3 py-1 rounded-full text-[11px] font-semibold text-text-secondary border border-border">Paper Trading Started: 2025-10-12</span>
                    <span className="bg-bg-elevated px-3 py-1 rounded-full text-[11px] font-semibold text-positive border border-border">Total Paper P&L: +$14,250</span>
                    <span className="bg-bg-elevated px-3 py-1 rounded-full text-[11px] font-semibold text-text-secondary border border-border">Win Rate: 58.2%</span>
                    <span className="bg-bg-elevated px-3 py-1 rounded-full text-[11px] font-semibold text-text-secondary border border-border">Sharpe: 1.84</span>
                </div>
            </div>

            <LayoutB
                left={
                    <div className="flex flex-col h-full gap-4 pt-4 px-2">
                        <h2 className="text-text-primary font-display text-xl tracking-tight">PAPER POSITIONS</h2>
                        <PositionsTable positions={positions} onClosePosition={setClosingPosition} />
                    </div>
                }
                right={
                    <div className="pt-4">
                        <ExecutePaperTradePanel onExecute={handleExecute} />
                    </div>
                }
                rightWidth="320px"
            />

            {closingPosition && (
                <ConfirmCloseModal
                    position={closingPosition}
                    onClose={() => setClosingPosition(null)}
                    onConfirm={handleConfirmClose}
                />
            )}
        </>
    );
}
