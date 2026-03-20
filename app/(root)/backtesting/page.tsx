'use client';

import { useState, useCallback, useEffect } from 'react';
import LayoutB from '@/components/psaa/layouts/LayoutB';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { KpiCard, EmptyState } from '@/components/psaa/ui';
import { PSAA_COLORS } from '@/lib/psaa/tokens';
import {
    DEFAULT_BACKTEST_CONFIG,
    MOCK_BACKTEST_SUMMARY,
    EQUITY_CURVE,
    BACKTEST_MONTHLY_RETURNS,
    type BacktestConfig,
} from '@/lib/psaa/models-backtest-sec-data';

/* ====================================================================== */
/*  Slider                                                                 */
/* ====================================================================== */
function Slider({
    label,
    value,
    min,
    max,
    step = 1,
    suffix = '',
    onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    suffix?: string;
    onChange: (v: number) => void;
}) {
    return (
        <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
                <label className="text-text-muted text-xs uppercase">{label}</label>
                <span className="text-text-primary text-sm tabular font-medium">{value}{suffix}</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full h-1.5 bg-border rounded-full appearance-none cursor-pointer accent-gold"
            />
        </div>
    );
}

/* ====================================================================== */
/*  BacktestConfigForm (right panel)                                       */
/* ====================================================================== */
function BacktestConfigForm({
    config,
    setConfig,
    onRun,
    running,
}: {
    config: BacktestConfig;
    setConfig: React.Dispatch<React.SetStateAction<BacktestConfig>>;
    onRun: () => void;
    running: boolean;
}) {
    const inputClass = 'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none tabular';
    const selectClass = 'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none cursor-pointer';
    const labelClass = 'text-text-muted text-xs uppercase block mb-1';

    return (
        <div>
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider border-b border-border pb-3 mb-4">
                Backtest Configuration
            </h3>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                    <label className={labelClass}>Start Date</label>
                    <input
                        type="date"
                        value={config.dateStart}
                        onChange={(e) => setConfig((p) => ({ ...p, dateStart: e.target.value }))}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>End Date</label>
                    <input
                        type="date"
                        value={config.dateEnd}
                        onChange={(e) => setConfig((p) => ({ ...p, dateEnd: e.target.value }))}
                        className={inputClass}
                    />
                </div>
            </div>

            <Slider
                label="Score Threshold"
                value={config.scoreThreshold}
                min={40} max={100}
                suffix=""
                onChange={(v) => setConfig((p) => ({ ...p, scoreThreshold: v }))}
            />
            <div className="text-right text-xs text-gold -mt-3 mb-3">Score ≥ {config.scoreThreshold}</div>

            <Slider label="Stop Loss %" value={config.stopLossPct} min={1} max={20} suffix="%" onChange={(v) => setConfig((p) => ({ ...p, stopLossPct: v }))} />
            <Slider label="Take Profit %" value={config.takeProfitPct} min={5} max={100} suffix="%" onChange={(v) => setConfig((p) => ({ ...p, takeProfitPct: v }))} />
            <Slider label="Position Size %" value={config.positionSizePct} min={1} max={10} suffix="%" onChange={(v) => setConfig((p) => ({ ...p, positionSizePct: v }))} />

            {/* Max Positions */}
            <div className="mb-4">
                <label className={labelClass}>Max Positions</label>
                <input
                    type="number"
                    min={1} max={20}
                    value={config.maxPositions}
                    onChange={(e) => setConfig((p) => ({ ...p, maxPositions: Number(e.target.value) }))}
                    className={inputClass}
                />
            </div>

            {/* Slippage */}
            <div className="mb-4">
                <label className={labelClass}>Slippage</label>
                <select
                    className={selectClass}
                    value={config.slippage}
                    onChange={(e) => setConfig((p) => ({ ...p, slippage: e.target.value }))}
                >
                    {['0.5%', '1%', '1.5% ★ Rec', '2%', 'Custom'].map((v) => (
                        <option key={v} value={v}>{v}</option>
                    ))}
                </select>
            </div>

            <Slider label="Max Pump %" value={config.maxPumpPct} min={0} max={100} suffix="%" onChange={(v) => setConfig((p) => ({ ...p, maxPumpPct: v }))} />

            {/* Universe checkboxes */}
            <div className="mb-4">
                <label className={labelClass}>Universe Filters</label>
                <div className="space-y-2">
                    {[
                        { key: 'priceLt5' as const, label: 'Price < $5' },
                        { key: 'volumeGt500k' as const, label: 'Volume > 500K' },
                        { key: 'floatLt50m' as const, label: 'Float < 50M' },
                    ].map(({ key, label }) => (
                        <label key={key} className="flex items-center gap-2 text-text-primary text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={config[key]}
                                onChange={(e) => setConfig((p) => ({ ...p, [key]: e.target.checked }))}
                                className="accent-gold w-4 h-4"
                            />
                            {label}
                        </label>
                    ))}
                </div>
            </div>

            {/* Run Button */}
            <button
                onClick={onRun}
                disabled={running}
                className={`w-full py-3 rounded font-semibold text-sm transition-all cursor-pointer ${running
                    ? 'bg-gold/50 text-bg-dark cursor-not-allowed'
                    : 'bg-gold text-bg-dark hover:opacity-90'
                    }`}
            >
                {running ? (
                    <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin inline-block w-4 h-4 border-2 border-bg-dark border-t-transparent rounded-full" />
                        Running...
                    </span>
                ) : (
                    '⏸ Run Backtest'
                )}
            </button>
        </div>
    );
}

/* ====================================================================== */
/*  Equity Curve SVG                                                       */
/* ====================================================================== */
function EquityCurveChart() {
    const data = EQUITY_CURVE;
    const W = 800, H = 280, PAD_L = 55, PAD_R = 10, PAD_T = 15, PAD_B = 35;
    const chartW = W - PAD_L - PAD_R;
    const chartH = H - PAD_T - PAD_B;

    const values = data.map((d) => d.value);
    const minV = Math.min(...values) * 0.9;
    const maxV = Math.max(...values) * 1.05;
    const rangeV = maxV - minV;

    const toX = (i: number) => PAD_L + (i / (data.length - 1)) * chartW;
    const toY = (v: number) => PAD_T + chartH - ((v - minV) / rangeV) * chartH;

    const lineD = data.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`).join(' ');
    const fillD = `${lineD} L${toX(data.length - 1).toFixed(1)},${(PAD_T + chartH).toFixed(1)} L${PAD_L},${(PAD_T + chartH).toFixed(1)} Z`;

    // Rolling max line for drawdown shading
    const maxLineD = data.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.rollingMax).toFixed(1)}`).join(' ');
    const drawdownFillD = `${maxLineD} ${data.map((p, i) => `L${toX(data.length - 1 - i).toFixed(1)},${toY(data[data.length - 1 - i].value).toFixed(1)}`).join(' ')} Z`;

    // Baseline
    const baseY = toY(10000);

    return (
        <div>
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">Equity Curve</h3>
            <div className="bg-bg-surface border border-border rounded-lg p-4">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 300 }}>
                    {/* Grid lines */}
                    {[minV, minV + rangeV * 0.25, minV + rangeV * 0.5, minV + rangeV * 0.75, maxV].map((v, i) => (
                        <g key={i}>
                            <text x={PAD_L - 5} y={toY(v) + 3} textAnchor="end" fill={PSAA_COLORS.textMuted} fontSize="9">
                                ${Math.round(v / 1000)}k
                            </text>
                            <line x1={PAD_L} y1={toY(v)} x2={W - PAD_R} y2={toY(v)} stroke={PSAA_COLORS.border} strokeWidth={0.5} strokeDasharray="4 4" />
                        </g>
                    ))}

                    {/* Baseline */}
                    <line x1={PAD_L} y1={baseY} x2={W - PAD_R} y2={baseY} stroke={PSAA_COLORS.textMuted} strokeWidth={1} strokeDasharray="4 2" opacity={0.5} />

                    {/* Drawdown shading */}
                    <path d={drawdownFillD} fill={PSAA_COLORS.negative} opacity={0.08} />

                    {/* Fill under line */}
                    <path d={fillD} fill={PSAA_COLORS.gold} opacity={0.08} />

                    {/* Main line */}
                    <path d={lineD} fill="none" stroke={PSAA_COLORS.gold} strokeWidth={2} />

                    {/* Month labels */}
                    {data.filter((_, i) => i % 3 === 0).map((p, i) => (
                        <g key={i}>
                            <line x1={toX(i * 3)} y1={PAD_T} x2={toX(i * 3)} y2={PAD_T + chartH} stroke={PSAA_COLORS.border} strokeWidth={0.5} strokeDasharray="2 4" />
                            <text x={toX(i * 3)} y={H - 8} textAnchor="middle" fill={PSAA_COLORS.textMuted} fontSize="7">
                                {p.month}
                            </text>
                        </g>
                    ))}
                </svg>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Monthly Returns (reused pattern)                                       */
/* ====================================================================== */
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function cellBg(val: number | null): string {
    if (val === null) return '';
    const abs = Math.abs(val);
    if (val > 0) {
        if (abs > 10) return 'bg-positive/40';
        if (abs > 5) return 'bg-positive/20';
        return 'bg-positive/10';
    }
    if (val < 0) {
        if (abs > 5) return 'bg-negative/20';
        return 'bg-negative/10';
    }
    return '';
}

function cellColor(val: number | null): string {
    if (val === null) return 'text-text-faint';
    return val > 0 ? 'text-positive' : val < 0 ? 'text-negative' : 'text-text-muted';
}

function BacktestMonthlyReturns() {
    return (
        <div>
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">Monthly Returns</h3>
            <div className="overflow-x-auto border border-border rounded-lg">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-bg-elevated">
                            <th className="text-[11px] text-text-muted font-semibold px-3 py-2 text-left">Year</th>
                            {MONTHS_SHORT.map((m) => (
                                <th key={m} className="text-[11px] text-text-muted font-semibold px-2 py-2 text-center w-[55px]">{m}</th>
                            ))}
                            <th className="text-[11px] text-text-muted font-semibold px-3 py-2 text-center w-[65px]">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {BACKTEST_MONTHLY_RETURNS.map((row) => (
                            <tr key={row.year} className="border-t border-border">
                                <td className="px-3 py-2 text-text-primary font-semibold tabular">{row.year}</td>
                                {row.months.map((val, i) => (
                                    <td key={i} className={`px-2 py-2 text-center tabular text-xs ${cellColor(val)} ${cellBg(val)}`}>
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
/*  ProgressSteps                                                          */
/* ====================================================================== */
function ProgressSteps({ step }: { step: number }) {
    const steps = [
        'Loading feature data...',
        'Applying filters...',
        'Running simulation...',
        'Calculating metrics...',
    ];

    return (
        <div className="flex flex-col items-center justify-center py-16">
            <div className="space-y-3 text-sm">
                {steps.map((s, i) => (
                    <div key={i} className={`flex items-center gap-2 transition-opacity ${i <= step ? 'opacity-100' : 'opacity-30'}`}>
                        {i < step ? (
                            <span className="text-positive">✓</span>
                        ) : i === step ? (
                            <span className="text-gold animate-spin inline-block">⟳</span>
                        ) : (
                            <span className="text-text-muted">○</span>
                        )}
                        <span className={i < step ? 'text-positive' : i === step ? 'text-gold' : 'text-text-muted'}>
                            {i < step ? `✓ ${s.replace('...', '')}` : s}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  BacktestResults (left panel)                                           */
/* ====================================================================== */
function BacktestResults({ state }: { state: 'idle' | 'running' | 'done'; }) {
    const [progressStep, setProgressStep] = useState(0);

    useEffect(() => {
        if (state !== 'running') { setProgressStep(0); return; }
        const timers = [
            setTimeout(() => setProgressStep(1), 500),
            setTimeout(() => setProgressStep(2), 1000),
            setTimeout(() => setProgressStep(3), 1500),
        ];
        return () => timers.forEach(clearTimeout);
    }, [state]);

    if (state === 'idle') {
        return (
            <div className="flex flex-col h-full items-center justify-center min-h-[400px]">
                <EmptyState
                    title="Ready for backtest"
                    description="Configure your strategy parameters on the right and run a simulation to see the results."
                    icon="📊"
                />
            </div>
        );
    }

    if (state === 'running') {
        return <ProgressSteps step={progressStep} />;
    }

    const s = MOCK_BACKTEST_SUMMARY;

    return (
        <div className="space-y-6 animate-[fadeIn_0.5s_ease]">
            {/* Summary bar */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <KpiCard label="Return" value={`+${s.returnPct}%`} valueColorClass="text-positive" />
                <KpiCard label="Sharpe" value={s.sharpe.toFixed(2)} />
                <KpiCard label="Sortino" value={s.sortino.toFixed(2)} />
                <KpiCard label="Max DD" value={`${s.maxDD}%`} valueColorClass="text-negative" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <KpiCard label="Win Rate" value={`${s.winRate}%`} />
                <KpiCard label="Profit Factor" value={s.profitFactor.toFixed(2)} />
                <KpiCard label="Trades" value={s.totalTrades.toString()} />
                <KpiCard label="Avg Hold" value={`${s.avgHoldDays}d`} />
            </div>

            <EquityCurveChart />
            <BacktestMonthlyReturns />

            <div className="text-center text-text-muted text-sm">
                {s.totalTrades} total trades — {Math.round(s.totalTrades * s.winRate / 100)} wins ({s.winRate}%) — {s.totalTrades - Math.round(s.totalTrades * s.winRate / 100)} losses ({(100 - s.winRate).toFixed(1)}%)
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function BacktestingPage() {
    const [config, setConfig] = useState(DEFAULT_BACKTEST_CONFIG);
    const [runState, setRunState] = useState<'idle' | 'running' | 'done'>('idle');

    const handleRun = useCallback(() => {
        setRunState('running');
        setTimeout(() => setRunState('done'), 2000);
    }, []);

    return (
        <>
            <div className="px-6 pt-6">
                <PageHeader title="BACKTESTING" subtitle="Strategy simulation & parameter optimization" />
            </div>
            <LayoutB
                left={
                    <div className="p-2">
                        <BacktestResults state={runState} />
                    </div>
                }
                right={<BacktestConfigForm config={config} setConfig={setConfig} onRun={handleRun} running={runState === 'running'} />}
                rightWidth="320px"
            />
        </>
    );
}
