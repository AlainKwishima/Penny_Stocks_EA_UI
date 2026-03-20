'use client';

import { useState, useMemo, useRef, useEffect, type MouseEvent as ReactMouseEvent } from 'react';
import Link from 'next/link';
import LayoutB from '@/components/psaa/layouts/LayoutB';
import { SignalBadge, PriceCell, PumpBar, Sparkline } from '@/components/psaa/ui';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';
import type { TickerData } from '@/components/psaa/ui/TickerRow';
import { type SignalLevel, PSAA_COLORS } from '@/lib/psaa/tokens';

/* ================================================================== */
/*  Mock helpers                                                       */
/* ================================================================== */
function findTicker(symbol: string): TickerData {
    return (
        MOCK_TICKERS.find((t) => t.symbol.toUpperCase() === symbol.toUpperCase()) ?? {
            symbol: symbol.toUpperCase(),
            companyName: symbol.toUpperCase() + ' Inc.',
            price: 1.25,
            prevPrice: 1.20,
            changePercent: 4.17,
            volume: 4_500_000,
            volumeRatio: 3.2,
            sentiment: 0.35,
            pumpProbability: 0.12,
            compositeScore: 87,
            signalLevel: 'STRONG_BUY' as SignalLevel,
            signalAge: '12m',
            sparklineData: Array.from({ length: 20 }, (_, i) => 1.1 + Math.sin(i * 0.3) * 0.15),
            isOnWatchlist: false,
        }
    );
}

/* ---- Mock OHLCV candles ---- */
interface Candle { o: number; h: number; l: number; c: number; v: number; t: number }
function generateCandles(base: number, n: number): Candle[] {
    const candles: Candle[] = [];
    let price = base;
    for (let i = 0; i < n; i++) {
        const o = price;
        const change = (Math.random() - 0.48) * base * 0.04;
        const c = o + change;
        const h = Math.max(o, c) + Math.random() * base * 0.015;
        const l = Math.min(o, c) - Math.random() * base * 0.015;
        const v = 500_000 + Math.random() * 5_000_000;
        candles.push({ o, h, l, c, v, t: Date.now() - (n - i) * 60_000 });
        price = c;
    }
    return candles;
}

/* ---- Mock SHAP data ---- */
const SHAP_FEATURES = [
    { feature: 'volume_ratio_5d', value: 0.28 },
    { feature: 'rsi_14', value: 0.18 },
    { feature: 'insider_buy_ratio', value: 0.15 },
    { feature: 'sentiment_score', value: 0.12 },
    { feature: 'float_turnover', value: -0.08 },
    { feature: 'short_interest_chg', value: -0.12 },
    { feature: 'dilution_risk', value: -0.05 },
    { feature: 'price_vs_vwap', value: 0.09 },
];

/* ---- Mock filings ---- */
const MOCK_FILINGS = [
    { date: '2024-02-24', form: '8-K', catalyst: 0.81, dilution: false, goingConcern: false, summary: 'Material definitive agreement — new partnership with major distributor.' },
    { date: '2024-02-18', form: '8-K', catalyst: 0.65, dilution: false, goingConcern: false, summary: 'Contract award — $12M government defense contract.' },
    { date: '2024-02-10', form: 'S-3', catalyst: 0.10, dilution: true, goingConcern: false, summary: 'Shelf registration for up to 50M shares at market.' },
    { date: '2024-01-28', form: '10-K', catalyst: 0.30, dilution: false, goingConcern: true, summary: 'Annual report with going concern language from auditor.' },
    { date: '2024-01-15', form: '8-K', catalyst: 0.45, dilution: false, goingConcern: false, summary: 'Q4 revenue beat — $8.2M vs $6.5M estimate.' },
];

/* ================================================================== */
/*  TickerHeader                                                       */
/* ================================================================== */
function TickerHeader({ data, watchlisted, onToggleWatchlist }: { data: TickerData; watchlisted: boolean; onToggleWatchlist: () => void }) {
    return (
        <div className="border-b border-border">
            {/* Row 1 */}
            <div className="px-6 py-3 flex items-center gap-4 bg-bg-surface flex-wrap">
                <Link href="/signals" className="text-text-muted hover:text-gold text-sm">← Back</Link>
                <span className="font-display text-2xl text-gold font-bold">${data.symbol}</span>
                <span className="text-text-secondary text-lg">{data.companyName}</span>
                <span className="text-border">|</span>
                <SignalBadge level={data.signalLevel} score={data.compositeScore} size="lg" />
                <span className="text-sm text-text-muted">Score: {data.compositeScore}/100</span>
                <span className="text-sm text-text-muted">Confidence: 74%</span>
                <div className="ml-auto flex items-center gap-2">
                    <button onClick={onToggleWatchlist} className="text-xl cursor-pointer hover:scale-110 transition-transform" title="Toggle watchlist">
                        {watchlisted ? <span className="text-gold">★</span> : <span className="text-text-muted">☆</span>}
                    </button>
                    <button className="text-text-muted hover:text-gold text-sm cursor-pointer">⏸ Alert</button>
                </div>
            </div>
            {/* Row 2 */}
            <div className="px-6 py-2 flex items-center gap-6 bg-bg-elevated text-sm flex-wrap">
                <span className="text-text-muted">NYSE</span>
                <span><span className="text-text-faint">Float:</span> <span className="tabular text-text-primary">8.2M</span></span>
                <span><span className="text-text-faint">MCap:</span> <span className="tabular text-text-primary">$42M</span></span>
                <span><span className="text-text-faint">Short:</span> <span className="tabular text-text-primary">14.2%</span></span>
                <span><span className="text-text-faint">ATR:</span> <span className="tabular text-text-primary">$0.08</span></span>
                <span className="text-border">|</span>
                <PriceCell value={data.price} prevValue={data.prevPrice} />
                <span className={`tabular ${data.changePercent >= 0 ? 'text-positive' : 'text-negative'}`}>
                    {data.changePercent >= 0 ? '▲' : '▼'} {Math.abs(data.changePercent).toFixed(2)}%
                </span>
                <span><span className="text-text-faint">Vol:</span> <span className="tabular text-text-primary">{(data.volume / 1e6).toFixed(1)}M</span></span>
                <span><span className="text-text-faint">VR:</span> <span className="tabular text-gold font-semibold">{data.volumeRatio.toFixed(1)}x</span></span>
                <span><span className="text-text-faint">VWAP:</span> <span className="tabular text-text-primary">${(data.price * 0.98).toFixed(2)}</span></span>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  Ticker Tabs                                                        */
/* ================================================================== */
const TABS = ['Signal Analysis', 'Price Chart', 'Fundamentals', 'SEC Filings', 'Sentiment', 'Trade History'] as const;
type TabName = typeof TABS[number];

function TickerTabs({ active, onChange }: { active: TabName; onChange: (t: TabName) => void }) {
    return (
        <div className="flex border-b border-border">
            {TABS.map((t) => (
                <button
                    key={t}
                    onClick={() => onChange(t)}
                    className={`px-5 py-3 text-sm font-medium cursor-pointer border-b-2 transition-colors ${active === t ? 'text-gold border-gold' : 'text-text-muted border-transparent hover:text-text-primary'
                        }`}
                >
                    {t}
                </button>
            ))}
        </div>
    );
}

/* ================================================================== */
/*  TAB 1: Signal Breakdown                                            */
/* ================================================================== */
const SCORE_COMPONENTS = [
    { label: 'Model Signal (LightGBM)', contribution: 28.7, weight: '35%', value: '0.82' },
    { label: 'Price Trend (LSTM)', contribution: 20.0, weight: '20%', value: 'UPWARD' },
    { label: 'Sentiment (FinBERT)', contribution: 12.4, weight: '20%', value: '+0.62' },
    { label: 'Catalyst Bonus', contribution: 18.0, weight: '15%', value: '+18 pts' },
    { label: 'Volume Anomaly', contribution: 8.7, weight: '10%', value: '8.7x' },
];

function SignalBreakdownTab({ data }: { data: TickerData }) {
    const maxShap = Math.max(...SHAP_FEATURES.map((f) => Math.abs(f.value)));

    return (
        <div className="p-6 space-y-8">
            {/* Score + Components */}
            <div className="flex gap-8">
                {/* Left: Big score */}
                <div className="flex flex-col items-center gap-3 min-w-[140px]">
                    <SignalBadge level={data.signalLevel} score={data.compositeScore} size="lg" />
                    <span className="font-display text-6xl text-gold font-bold">{data.compositeScore}</span>
                    <span className="text-lg text-text-muted">{data.signalLevel.replace('_', ' ')}</span>
                </div>
                {/* Right: Component bars */}
                <div className="flex-1 space-y-1">
                    {SCORE_COMPONENTS.map((c) => (
                        <div key={c.label} className="flex items-center gap-3 mb-3">
                            <span className="text-sm text-text-muted w-48 shrink-0">{c.label} <span className="text-text-faint">({c.weight})</span></span>
                            <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${c.contribution > 0 ? 'bg-positive' : 'bg-negative'}`}
                                    style={{ width: `${Math.min(c.contribution, 100)}%` }}
                                />
                            </div>
                            <span className="tabular text-sm w-16 text-right text-text-primary">{c.value}</span>
                        </div>
                    ))}

                    {/* Pump risk row */}
                    <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
                        <span className="text-sm text-text-muted w-48 shrink-0">Pump Risk</span>
                        <PumpBar probability={data.pumpProbability ?? 0} />
                        <span className="text-positive text-sm font-semibold">
                            {Math.round((data.pumpProbability ?? 0) * 100)}% — {(data.pumpProbability ?? 0) < 0.25 ? 'LOW ✓' : (data.pumpProbability ?? 0) < 0.50 ? 'MODERATE' : 'HIGH ⚠'}
                        </span>
                    </div>
                </div>
            </div>

            {/* SHAP Feature Importance */}
            <div>
                <h3 className="text-text-muted text-sm uppercase mb-3 tracking-wider font-semibold">Feature Importance (SHAP)</h3>
                <div className="space-y-2">
                    {SHAP_FEATURES.map((f) => {
                        const pct = (Math.abs(f.value) / maxShap) * 45;
                        const isPositive = f.value > 0;
                        return (
                            <div key={f.feature} className="flex items-center gap-2 h-6">
                                <span className="text-xs text-text-muted w-40 text-right shrink-0 truncate">{f.feature}</span>
                                <div className="flex-1 flex items-center h-full">
                                    <div className="w-1/2 flex justify-end">
                                        {!isPositive && (
                                            <div className="h-1.5 rounded-l bg-negative" style={{ width: `${pct}%` }} />
                                        )}
                                    </div>
                                    <div className="w-px h-full bg-border" />
                                    <div className="w-1/2">
                                        {isPositive && (
                                            <div className="h-1.5 rounded-r bg-positive" style={{ width: `${pct}%` }} />
                                        )}
                                    </div>
                                </div>
                                <span className={`tabular text-xs w-12 ${isPositive ? 'text-positive' : 'text-negative'}`}>
                                    {f.value > 0 ? '+' : ''}{f.value.toFixed(2)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  TAB 2: Price Chart (SVG Candles)                                   */
/* ================================================================== */
function PriceChartTab({ data }: { data: TickerData }) {
    const [timeframe, setTimeframe] = useState('1D');
    const candles = useMemo(() => generateCandles(data.price, 60), [data.price]);
    const svgRef = useRef<SVGSVGElement>(null);
    const [crosshair, setCrosshair] = useState<{ x: number; y: number; candle: Candle | null } | null>(null);

    const W = 900, H = 300, VOL_H = 60;
    const chartH = H - VOL_H;

    const priceMin = Math.min(...candles.map((c) => c.l)) * 0.998;
    const priceMax = Math.max(...candles.map((c) => c.h)) * 1.002;
    const priceRange = priceMax - priceMin || 1;
    const volMax = Math.max(...candles.map((c) => c.v));

    const candleW = W / candles.length;
    const py = (p: number) => chartH - ((p - priceMin) / priceRange) * chartH;

    // MA20
    const ma20 = candles.map((_, i) => {
        if (i < 19) return null;
        const sum = candles.slice(i - 19, i + 1).reduce((a, c) => a + c.c, 0);
        return sum / 20;
    });

    // VWAP
    let cumVP = 0, cumV = 0;
    const vwap = candles.map((c) => {
        const typical = (c.h + c.l + c.c) / 3;
        cumVP += typical * c.v;
        cumV += c.v;
        return cumVP / cumV;
    });

    // Trade levels
    const entry = data.price * 0.98;
    const stop = data.price * 0.91;
    const target1 = data.price * 1.15;
    const target2 = data.price * 1.30;

    const handleMouseMove = (e: ReactMouseEvent<SVGSVGElement>) => {
        const rect = svgRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const idx = Math.min(Math.max(Math.floor(x / candleW), 0), candles.length - 1);
        setCrosshair({ x, y: e.clientY - rect.top, candle: candles[idx] });
    };

    const TF = ['1m', '5m', '15m', '1h', '1D', '5D'] as const;

    return (
        <div className="p-6">
            {/* Timeframe buttons */}
            <div className="flex gap-1 mb-4">
                {TF.map((tf) => (
                    <button
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        className={`text-xs px-3 py-1 rounded cursor-pointer ${timeframe === tf ? 'bg-gold text-bg-dark font-semibold' : 'bg-bg-elevated text-text-muted hover:text-text-primary'
                            }`}
                    >
                        {tf}
                    </button>
                ))}
            </div>

            {/* SVG Chart */}
            <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                className="w-full bg-bg-dark rounded-lg block"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setCrosshair(null)}
            >
                {/* Candle bodies + wicks */}
                {candles.map((c, i) => {
                    const x = i * candleW;
                    const green = c.c >= c.o;
                    const color = green ? PSAA_COLORS.positive : PSAA_COLORS.negative;
                    const bodyTop = py(Math.max(c.o, c.c));
                    const bodyBot = py(Math.min(c.o, c.c));
                    const bodyH = Math.max(bodyBot - bodyTop, 1);
                    return (
                        <g key={i}>
                            {/* Wick */}
                            <line x1={x + candleW / 2} x2={x + candleW / 2} y1={py(c.h)} y2={py(c.l)} stroke={color} strokeWidth={1} />
                            {/* Body */}
                            <rect x={x + 2} y={bodyTop} width={candleW - 4} height={bodyH} fill={color} rx={1} />
                        </g>
                    );
                })}

                {/* Volume bars */}
                {candles.map((c, i) => {
                    const x = i * candleW;
                    const green = c.c >= c.o;
                    const vH = (c.v / volMax) * VOL_H;
                    return (
                        <rect key={`v${i}`} x={x + 1} y={H - vH} width={candleW - 2} height={vH} fill={green ? `${PSAA_COLORS.positive}40` : `${PSAA_COLORS.negative}40`} />
                    );
                })}

                {/* VWAP line */}
                <polyline
                    points={vwap.map((v, i) => `${i * candleW + candleW / 2},${py(v)}`).join(' ')}
                    fill="none" stroke={PSAA_COLORS.gold} strokeWidth={1} strokeDasharray="4 2" opacity={0.7}
                />

                {/* MA20 line */}
                <polyline
                    points={ma20.map((v, i) => v !== null ? `${i * candleW + candleW / 2},${py(v)}` : '').filter(Boolean).join(' ')}
                    fill="none" stroke={PSAA_COLORS.cyan} strokeWidth={1.5} opacity={0.8}
                />

                {/* Trade level lines */}
                {[
                    { price: entry, color: PSAA_COLORS.gold, label: 'Entry' },
                    { price: stop, color: PSAA_COLORS.negative, label: 'Stop' },
                    { price: target1, color: PSAA_COLORS.positive, label: 'T1' },
                    { price: target2, color: PSAA_COLORS.cyan, label: 'T2' },
                ].map((lvl) => (
                    <g key={lvl.label}>
                        <line x1={0} x2={W} y1={py(lvl.price)} y2={py(lvl.price)} stroke={lvl.color} strokeWidth={1} strokeDasharray="6 3" opacity={0.5} />
                        <text x={W - 4} y={py(lvl.price) - 3} fill={lvl.color} fontSize={9} textAnchor="end" opacity={0.7}>{lvl.label} ${lvl.price.toFixed(2)}</text>
                    </g>
                ))}

                {/* Signal marker at candle 45 */}
                <polygon
                    points={`${45 * candleW + candleW / 2 - 5},${py(candles[45]?.l ?? 0) + 12} ${45 * candleW + candleW / 2 + 5},${py(candles[45]?.l ?? 0) + 12} ${45 * candleW + candleW / 2},${py(candles[45]?.l ?? 0) + 2}`}
                    fill={PSAA_COLORS.gold}
                />

                {/* Crosshair */}
                {crosshair && (
                    <>
                        <line x1={crosshair.x} x2={crosshair.x} y1={0} y2={H} stroke={PSAA_COLORS.textMuted} strokeWidth={0.5} strokeDasharray="2 2" />
                        <line x1={0} x2={W} y1={crosshair.y} y2={crosshair.y} stroke={PSAA_COLORS.textMuted} strokeWidth={0.5} strokeDasharray="2 2" />
                        {crosshair.candle && (
                            <g>
                                <rect x={Math.min(crosshair.x + 8, W - 120)} y={8} width={115} height={58} rx={4} fill={PSAA_COLORS.bgElevated} stroke={PSAA_COLORS.border} />
                                <text x={Math.min(crosshair.x + 14, W - 114)} y={22} fill={PSAA_COLORS.textMuted} fontSize={8}>
                                    O:{crosshair.candle.o.toFixed(3)} H:{crosshair.candle.h.toFixed(3)}
                                </text>
                                <text x={Math.min(crosshair.x + 14, W - 114)} y={34} fill={PSAA_COLORS.textMuted} fontSize={8}>
                                    L:{crosshair.candle.l.toFixed(3)} C:{crosshair.candle.c.toFixed(3)}
                                </text>
                                <text x={Math.min(crosshair.x + 14, W - 114)} y={46} fill={PSAA_COLORS.textMuted} fontSize={8}>
                                    Vol:{(crosshair.candle.v / 1e6).toFixed(2)}M
                                </text>
                                <text x={Math.min(crosshair.x + 14, W - 114)} y={58} fill={PSAA_COLORS.textMuted} fontSize={8}>
                                    {new Date(crosshair.candle.t).toLocaleTimeString()}
                                </text>
                            </g>
                        )}
                    </>
                )}
            </svg>

            {/* Legend */}
            <div className="flex gap-4 mt-2 text-xs text-text-muted">
                <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-gold inline-block" style={{ borderBottom: `1px dashed ${PSAA_COLORS.gold}` }} /> VWAP</span>
                <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-cyan inline-block" /> MA20</span>
                <span className="flex items-center gap-1"><span className="text-gold">▲</span> Signal Entry</span>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  TAB 3: Fundamentals (placeholder)                                  */
/* ================================================================== */
function FundamentalsTab() {
    return (
        <div className="p-6">
            <div className="text-gold font-display text-2xl mb-2">Fundamentals</div>
            <p className="text-text-muted">Phase 7 — Coming soon. Will include financial statements, ratios, and peer comparison.</p>
        </div>
    );
}

/* ================================================================== */
/*  TAB 4: SEC Filings                                                 */
/* ================================================================== */
function SecFilingsTab({ data }: { data: TickerData }) {
    const latestCatalyst = MOCK_FILINGS[0];

    return (
        <div className="p-6 space-y-4">
            {/* Header */}
            <div className="flex items-center gap-4 text-sm">
                <span className="text-text-primary font-semibold">{data.companyName}</span>
                <span className="text-text-muted">CIK: 0001234567</span>
                <a href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&company=${data.symbol}`} target="_blank" rel="noopener" className="text-info hover:underline">
                    View on EDGAR ↗
                </a>
            </div>

            {/* Catalyst alert */}
            {latestCatalyst.catalyst > 0.60 && (
                <div className="bg-bg-elevated border-l-4 border-gold p-4 rounded-r-lg">
                    <div className="text-gold font-semibold text-sm mb-1">⚡ LATEST: {latestCatalyst.form} filed 2h ago — Catalyst Score: {latestCatalyst.catalyst.toFixed(2)} HIGH</div>
                    <p className="text-text-muted text-sm mb-2">{latestCatalyst.summary}</p>
                    <div className="flex gap-2">
                        {['partnership', 'material agreement', 'distributor'].map((kw) => (
                            <span key={kw} className="bg-gold/20 text-gold rounded px-2 py-0.5 text-xs">{kw}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* Filings table */}
            <div className="border border-border rounded-lg overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-[100px_80px_80px_80px_1fr] px-4 py-2 bg-bg-elevated text-[11px] uppercase text-text-faint tracking-wider border-b border-border">
                    <span>Date</span><span>Form</span><span>Catalyst</span><span>Dilution?</span><span>Summary</span>
                </div>
                {MOCK_FILINGS.map((f, i) => {
                    let rowClass = '';
                    let badges: { label: string; color: string }[] = [];
                    if (f.goingConcern) {
                        rowClass = 'bg-negative/10 border-l-4 border-negative';
                        badges.push({ label: 'GOING CONCERN', color: 'bg-negative text-white' });
                    } else if (f.dilution) {
                        rowClass = 'bg-negative/5 border-l-4 border-negative';
                        badges.push({ label: 'DILUTION ⚠', color: 'bg-negative text-white' });
                    } else if (f.catalyst > 0.80) {
                        rowClass = 'bg-positive/5 border-l-4 border-positive';
                        badges.push({ label: 'STRONG CATALYST', color: 'bg-positive text-white' });
                    } else if (f.catalyst > 0.60) {
                        rowClass = 'bg-gold/5 border-l-4 border-gold';
                    }

                    return (
                        <div key={i} className={`grid grid-cols-[100px_80px_80px_80px_1fr] px-4 py-2.5 items-center text-sm border-b border-border ${rowClass}`}>
                            <span className="tabular text-text-muted">{f.date}</span>
                            <span className="text-text-primary font-semibold">{f.form}</span>
                            <span className={`tabular ${f.catalyst > 0.60 ? 'text-positive font-semibold' : 'text-text-muted'}`}>{f.catalyst.toFixed(2)}</span>
                            <span>{f.dilution ? <span className="text-negative font-semibold">YES</span> : <span className="text-text-muted">No</span>}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-text-muted truncate">{f.summary}</span>
                                {badges.map((b) => (
                                    <span key={b.label} className={`${b.color} text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0`}>{b.label}</span>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ================================================================== */
/*  TAB 5: Sentiment (placeholder)                                     */
/* ================================================================== */
function SentimentTab() {
    return (
        <div className="p-6">
            <div className="text-gold font-display text-2xl mb-2">Sentiment Analysis</div>
            <p className="text-text-muted">Phase 7 — Coming soon. Will include FinBERT scores, social media volume, and news sentiment timeline.</p>
        </div>
    );
}

/* ================================================================== */
/*  TAB 6: Trade History (placeholder)                                 */
/* ================================================================== */
function TradeHistoryTab() {
    return (
        <div className="p-6">
            <div className="text-gold font-display text-2xl mb-2">Trade History</div>
            <p className="text-text-muted">Phase 11 — Coming soon. Will show all executed trades for this ticker.</p>
        </div>
    );
}

/* ================================================================== */
/*  TradeLevels (sticky bottom)                                        */
/* ================================================================== */
function TradeLevels({ price }: { price: number }) {
    const entry = `$${(price * 0.98).toFixed(2)}–$${(price * 1.02).toFixed(2)}`;
    const stop = `$${(price * 0.91).toFixed(2)}`;
    const t1 = `$${(price * 1.15).toFixed(2)}`;
    const t2 = `$${(price * 1.30).toFixed(2)}`;

    const levels = [
        { label: 'Entry', value: entry, pct: '', border: 'border-gold', color: 'text-gold' },
        { label: 'Stop Loss', value: stop, pct: '(-7.3%)', border: 'border-negative', color: 'text-negative' },
        { label: 'Target 1', value: t1, pct: '(+15.3%)', border: 'border-positive', color: 'text-positive' },
        { label: 'Target 2', value: t2, pct: '(+29.8%)', border: 'border-positive/70', color: 'text-positive/70' },
        { label: 'Size', value: '3.2% ($1,546)', pct: '', border: 'border-info', color: 'text-info' },
    ];

    return (
        <div className="sticky bottom-0 bg-bg-elevated border-t-2 border-gold p-4 flex items-center gap-4 flex-wrap">
            {levels.map((l) => (
                <div key={l.label} className={`border ${l.border} rounded p-3 min-w-[130px]`}>
                    <div className="text-[10px] uppercase text-text-muted mb-1">{l.label}</div>
                    <div className={`tabular text-sm font-bold ${l.color}`}>{l.value} {l.pct}</div>
                </div>
            ))}
            <div className="ml-auto flex gap-2">
                <button className="px-3 py-2 bg-bg-surface border border-border rounded text-sm text-text-muted hover:text-gold cursor-pointer">⏸ Copy Levels</button>
                <button className="px-3 py-2 bg-bg-surface border border-border rounded text-sm text-text-muted opacity-50 cursor-not-allowed" disabled>▶ Execute</button>
            </div>
        </div>
    );
}

/* ================================================================== */
/*  Right Panel (compact summary)                                      */
/* ================================================================== */
function RightPanel({ data, watchlisted, onToggleWatchlist }: { data: TickerData; watchlisted: boolean; onToggleWatchlist: () => void }) {
    return (
        <div className="space-y-4">
            {/* Score card */}
            <div className="bg-bg-surface border border-border rounded-lg p-4">
                <div className="flex items-center gap-3 mb-4">
                    <span className="font-display text-4xl font-bold text-gold">{data.compositeScore}</span>
                    <SignalBadge level={data.signalLevel} size="md" />
                </div>
                {/* Mini bars */}
                {SCORE_COMPONENTS.map((c) => (
                    <div key={c.label} className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] text-text-muted w-28 truncate">{c.label}</span>
                        <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-positive" style={{ width: `${Math.min(c.contribution, 100)}%` }} />
                        </div>
                        <span className="tabular text-[10px] text-text-muted w-8 text-right">{c.contribution.toFixed(0)}%</span>
                    </div>
                ))}
            </div>

            {/* Condensed trade levels */}
            <div className="bg-bg-surface border border-border rounded-lg p-4">
                <h3 className="text-[11px] uppercase text-text-muted font-semibold mb-3 tracking-wider">Trade Levels</h3>
                <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between"><span className="text-text-muted">Entry</span><span className="tabular text-gold">${(data.price * 0.98).toFixed(2)}–${(data.price * 1.02).toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted">Stop</span><span className="tabular text-negative">${(data.price * 0.91).toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted">Target 1</span><span className="tabular text-positive">${(data.price * 1.15).toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted">Target 2</span><span className="tabular text-positive">${(data.price * 1.30).toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted">Size</span><span className="tabular text-info">3.2%</span></div>
                </div>
            </div>

            {/* Actions */}
            <button
                onClick={onToggleWatchlist}
                className="w-full px-4 py-2.5 bg-bg-surface border border-border rounded-lg text-sm font-semibold hover:border-gold cursor-pointer transition-colors"
            >
                {watchlisted ? '★ Remove from Watchlist' : '☆ Add to Watchlist'}
            </button>
            <button className="w-full px-4 py-2.5 bg-bg-surface border border-border rounded-lg text-sm text-text-muted hover:border-gold cursor-pointer transition-colors">
                ⏸ Set Alert Threshold
            </button>
        </div>
    );
}

/* ================================================================== */
/*  Page Component (client wrapper)                                    */
/* ================================================================== */
export default function TickerDetailClient({ symbol }: { symbol: string }) {
    const data = findTicker(symbol);
    const [activeTab, setActiveTab] = useState<TabName>('Signal Analysis');
    const [watchlisted, setWatchlisted] = useState(data.isOnWatchlist ?? false);

    const mainContent = (
        <div className="flex flex-col h-full">
            <TickerHeader data={data} watchlisted={watchlisted} onToggleWatchlist={() => setWatchlisted(!watchlisted)} />
            <TickerTabs active={activeTab} onChange={setActiveTab} />
            <div className="flex-1 overflow-y-auto transition-opacity duration-fast">
                {activeTab === 'Signal Analysis' && <SignalBreakdownTab data={data} />}
                {activeTab === 'Price Chart' && <PriceChartTab data={data} />}
                {activeTab === 'Fundamentals' && <FundamentalsTab />}
                {activeTab === 'SEC Filings' && <SecFilingsTab data={data} />}
                {activeTab === 'Sentiment' && <SentimentTab />}
                {activeTab === 'Trade History' && <TradeHistoryTab />}
            </div>
            <TradeLevels price={data.price} />
        </div>
    );

    const rightPanel = (
        <RightPanel data={data} watchlisted={watchlisted} onToggleWatchlist={() => setWatchlisted(!watchlisted)} />
    );

    return <LayoutB left={mainContent} right={rightPanel} rightWidth="340px" />;
}
