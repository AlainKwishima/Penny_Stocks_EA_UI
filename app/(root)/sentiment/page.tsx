'use client';

import { useState } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { KpiCard } from '@/components/psaa/ui';
import {
    SENTIMENT_KPIS,
    SENTIMENT_TIMELINE,
    REDDIT_VELOCITY,
    TOP_SENTIMENT_TICKERS,
} from '@/lib/psaa/live-paper-pipeline-sentiment-data';
import { PSAA_COLORS } from '@/lib/psaa/tokens';

/* ====================================================================== */
/*  FilterBar                                                              */
/* ====================================================================== */
function FilterBar() {
    return (
        <div className="flex flex-wrap items-center gap-3 mb-6 bg-bg-surface p-3 rounded-lg border border-border">
            <select className="bg-bg-elevated border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none cursor-pointer w-40">
                <option value="all">All Tickers</option>
                <option value="watchlist">Watchlist Only</option>
                <option value="portfolio">Portfolio Only</option>
            </select>

            <select className="bg-bg-elevated border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none cursor-pointer w-40">
                <option value="24h">Timeframe: 24h</option>
                <option value="7d">Timeframe: 7 Days</option>
                <option value="30d">Timeframe: 30 Days</option>
            </select>

            <select className="bg-bg-elevated border border-border text-text-primary text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none cursor-pointer w-40">
                <option value="all">Source: All</option>
                <option value="reddit">Source: Reddit</option>
                <option value="stocktwits">Source: StockTwits</option>
                <option value="news">Source: News APIs</option>
            </select>
        </div>
    );
}

/* ====================================================================== */
/*  Bull/Bear Timeline Chart (SVG Area)                                    */
/* ====================================================================== */
function BullBearTimeline() {
    const data = SENTIMENT_TIMELINE;
    const W = 800, H = 220, PAD_L = 40, PAD_R = 10, PAD_T = 20, PAD_B = 30;
    const chartW = W - PAD_L - PAD_R;
    const chartH = H - PAD_T - PAD_B;

    const maxV = Math.max(...data.map((d) => d.bullish + d.bearish)) * 1.1;

    const toX = (i: number) => PAD_L + (i / (data.length - 1)) * chartW;
    const toY = (v: number) => PAD_T + chartH - (v / maxV) * chartH;

    // Bullish path (top layer, stacked on bearish)
    const bullLine = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(d.bullish + d.bearish).toFixed(1)}`).join(' ');
    const bullFill = `${bullLine} ${data.map((d, i) => `L${toX(data.length - 1 - i).toFixed(1)},${toY(data[data.length - 1 - i].bearish).toFixed(1)}`).join(' ')} Z`;

    // Bearish path (bottom layer)
    const bearLine = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(d.bearish).toFixed(1)}`).join(' ');
    const bearFill = `${bearLine} L${toX(data.length - 1).toFixed(1)},${(PAD_T + chartH).toFixed(1)} L${PAD_L},${(PAD_T + chartH).toFixed(1)} Z`;

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold">
                    Social Volume (Stacked Bull vs Bear)
                </h3>
                <div className="flex gap-4 text-[10px] font-bold tracking-wider">
                    <span className="text-positive flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-positive" /> BULLISH</span>
                    <span className="text-negative flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-negative" /> BEARISH</span>
                </div>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
                {/* Y Axis Grid */}
                {[0, 0.5, 1].map((ratio) => {
                    const v = maxV * ratio;
                    const y = toY(v);
                    return (
                        <g key={ratio}>
                            <text x={PAD_L - 5} y={y + 3} textAnchor="end" fill={PSAA_COLORS.textMuted} fontSize="9">{Math.round(v)}</text>
                            <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke={PSAA_COLORS.border} strokeWidth={0.5} strokeDasharray="4 4" />
                        </g>
                    );
                })}

                {/* Chart Areas */}
                <path d={bearFill} fill={PSAA_COLORS.negative} opacity={0.3} />
                <path d={bearLine} fill="none" stroke={PSAA_COLORS.negative} strokeWidth={1.5} />

                <path d={bullFill} fill={PSAA_COLORS.positive} opacity={0.3} />
                <path d={bullLine} fill="none" stroke={PSAA_COLORS.positive} strokeWidth={1.5} />

                {/* X Axis Labels */}
                {[0, 6, 12, 18, 23].map((hr) => (
                    <g key={hr}>
                        <line x1={toX(hr)} y1={PAD_T + chartH} x2={toX(hr)} y2={PAD_T + chartH + 5} stroke={PSAA_COLORS.border} strokeWidth={1} />
                        <text x={toX(hr)} y={H - 5} textAnchor="middle" fill={PSAA_COLORS.textMuted} fontSize="9">- {24 - hr}h</text>
                    </g>
                ))}
            </svg>
        </div>
    );
}

/* ====================================================================== */
/*  Reddit Velocity Bar Chart                                              */
/* ====================================================================== */
function RedditVelocityChart() {
    const data = REDDIT_VELOCITY;
    const W = 500, H = 220, PAD_L = 40, PAD_R = 10, PAD_T = 20, PAD_B = 30;
    const chartW = W - PAD_L - PAD_R;
    const chartH = H - PAD_T - PAD_B;

    const maxV = Math.max(...data.map((d) => d.mentions)) * 1.1;
    const barW = chartW / data.length - 2;

    const toY = (v: number) => (v / maxV) * chartH;

    return (
        <div className="bg-bg-surface border border-border rounded-lg p-4">
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">
                Reddit Mention Velocity — /r/pennystocks
            </h3>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
                {/* Baseline & MaxLine */}
                <line x1={PAD_L} y1={PAD_T} x2={W - PAD_R} y2={PAD_T} stroke={PSAA_COLORS.border} strokeWidth={0.5} strokeDasharray="4 4" />
                <text x={PAD_L - 5} y={PAD_T + 4} textAnchor="end" fill={PSAA_COLORS.textMuted} fontSize="9">{Math.round(maxV)}</text>
                <line x1={PAD_L} y1={PAD_T + chartH} x2={W - PAD_R} y2={PAD_T + chartH} stroke={PSAA_COLORS.textMuted} strokeWidth={1} opacity={0.3} />

                {/* Bars */}
                {data.map((d, i) => {
                    const x = PAD_L + i * (barW + 2) + 1;
                    const h = toY(d.mentions);
                    const y = PAD_T + chartH - h;

                    return (
                        <g key={i}>
                            <rect
                                x={x}
                                y={y}
                                width={barW}
                                height={h}
                                fill={d.isSpike ? PSAA_COLORS.gold : PSAA_COLORS.textMuted}
                                rx={1}
                                opacity={d.isSpike ? 0.9 : 0.4}
                            />
                            {d.isSpike && (
                                <text x={x + barW / 2} y={y - 4} textAnchor="middle" fill={PSAA_COLORS.gold} fontSize="8" fontWeight="bold">SPIKE</text>
                            )}
                        </g>
                    );
                })}

                {/* X Axis */}
                {[0, 6, 12, 18, 23].map((hr) => (
                    <text key={hr} x={PAD_L + hr * (barW + 2) + barW / 2} y={H - 5} textAnchor="middle" fill={PSAA_COLORS.textMuted} fontSize="9">
                        -{24 - hr}h
                    </text>
                ))}
            </svg>
        </div>
    );
}

/* ====================================================================== */
/*  Tickers Table                                                          */
/* ====================================================================== */
function TopTickersTable() {
    return (
        <div className="mt-6 border border-border rounded-lg overflow-hidden">
            <div className="bg-bg-elevated px-4 py-3 border-b border-border">
                <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold">
                    Most Discussed Tickers (24h)
                </h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-bg-elevated/50 text-[10px] uppercase tracking-wider text-text-muted">
                        <tr>
                            <th className="px-4 py-3 font-semibold w-24">Ticker</th>
                            <th className="px-4 py-3 font-semibold text-right">Mentions (1h)</th>
                            <th className="px-4 py-3 font-semibold text-right">Mentions (24h)</th>
                            <th className="px-4 py-3 font-semibold text-right">Velocity</th>
                            <th className="px-4 py-3 font-semibold text-right">Avg Sentiment</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {TOP_SENTIMENT_TICKERS.map((t) => {
                            const isSpike = t.velocity > 3.0;
                            const sentColor = t.avgSentiment > 0.4 ? 'text-positive' : t.avgSentiment < -0.1 ? 'text-negative' : 'text-text-primary';

                            return (
                                <tr key={t.ticker} className="hover:bg-bg-elevated/30 transition-colors">
                                    <td className="px-4 py-3 font-bold text-gold">${t.ticker}</td>
                                    <td className="px-4 py-3 tabular text-right text-text-secondary">{t.mentions1h.toLocaleString()}</td>
                                    <td className="px-4 py-3 tabular text-right text-text-primary">{t.mentions24h.toLocaleString()}</td>
                                    <td className={`px-4 py-3 tabular font-bold text-right ${isSpike ? 'text-gold' : 'text-text-muted'}`}>
                                        {t.velocity.toFixed(2)}x
                                    </td>
                                    <td className={`px-4 py-3 tabular font-bold text-right ${sentColor}`}>
                                        {t.avgSentiment > 0 ? '+' : ''}{t.avgSentiment.toFixed(2)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function SentimentPage() {
    return (
        <LayoutA>
            <PageHeader
                title="SENTIMENT ANALYSIS"
                subtitle="Social signal monitoring & velocity spikes"
                liveIndicator
            />

            <div className="mt-6">
                <FilterBar />

                {/* KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {SENTIMENT_KPIS.map((kpi) => (
                        <KpiCard
                            key={kpi.label}
                            label={kpi.label}
                            value={kpi.value}
                            secondary={kpi.subtitle ? [{ label: kpi.subtitle, value: '' }] : undefined}
                            valueColorClass={kpi.color === 'green' ? 'text-positive' : kpi.color === 'red' ? 'text-negative' : 'text-text-primary'}
                        />
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3">
                        <BullBearTimeline />
                    </div>
                    <div className="lg:col-span-2">
                        <RedditVelocityChart />
                    </div>
                </div>

                {/* Table */}
                <TopTickersTable />
            </div>
        </LayoutA>
    );
}
