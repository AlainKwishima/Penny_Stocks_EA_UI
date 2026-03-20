'use client';

import { useState, useCallback } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { KpiCard } from '@/components/psaa/ui';
import { useToast } from '@/components/psaa/ui/ToastProvider';
import {
    MODEL_KPIS,
    SCORE_DISTRIBUTION,
    AUC_TIMELINE,
    FEATURE_DRIFT,
    MODEL_VERSIONS,
} from '@/lib/psaa/models-backtest-sec-data';

/* ====================================================================== */
/*  Score Distribution SVG Bar Chart                                       */
/* ====================================================================== */
function ScoreDistributionChart() {
    const maxCount = Math.max(...SCORE_DISTRIBUTION.map((b) => b.count));
    const W = 380, H = 200, PAD_L = 35, PAD_B = 30, PAD_T = 10;
    const barW = (W - PAD_L - 10) / SCORE_DISTRIBUTION.length - 4;
    const chartH = H - PAD_B - PAD_T;

    return (
        <div>
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">
                Signal Score Distribution — Last 30 Days
            </h3>
            <div className="bg-bg-surface border border-border rounded-lg p-4">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
                    {/* Y-axis labels */}
                    {[0, Math.round(maxCount / 2), maxCount].map((v, i) => {
                        const y = PAD_T + chartH - (v / maxCount) * chartH;
                        return (
                            <text key={i} x={PAD_L - 5} y={y + 3} textAnchor="end" fill="#64748b" fontSize="9">
                                {v}
                            </text>
                        );
                    })}
                    {/* Bars */}
                    {SCORE_DISTRIBUTION.map((b, i) => {
                        const x = PAD_L + i * (barW + 4) + 2;
                        const barH = (b.count / maxCount) * chartH;
                        const y = PAD_T + chartH - barH;
                        return (
                            <g key={b.range}>
                                <rect x={x} y={y} width={barW} height={barH} fill={b.color} rx={2} opacity={0.85} />
                                <text x={x + barW / 2} y={y - 4} textAnchor="middle" fill="#94a3b8" fontSize="8">
                                    {b.count}
                                </text>
                                <text
                                    x={x + barW / 2}
                                    y={H - PAD_B + 14}
                                    textAnchor="middle"
                                    fill="#64748b"
                                    fontSize="7"
                                >
                                    {b.range}
                                </text>
                            </g>
                        );
                    })}
                    {/* Baseline */}
                    <line x1={PAD_L} y1={PAD_T + chartH} x2={W - 5} y2={PAD_T + chartH} stroke="#334155" strokeWidth={1} />
                </svg>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  AUC Timeline SVG Line Chart                                            */
/* ====================================================================== */
function AucTimelineChart() {
    const data = AUC_TIMELINE;
    const W = 600, H = 200, PAD_L = 40, PAD_R = 10, PAD_T = 10, PAD_B = 25;
    const chartW = W - PAD_L - PAD_R;
    const chartH = H - PAD_T - PAD_B;
    const minY = 0.4, maxY = 0.8, rangeY = maxY - minY;

    const toX = (i: number) => PAD_L + (i / (data.length - 1)) * chartW;
    const toY = (v: number) => PAD_T + chartH - ((v - minY) / rangeY) * chartH;

    const pathD = data.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.auc).toFixed(1)}`).join(' ');

    const currentAuc = data[data.length - 1].auc;
    const lineColor = currentAuc >= 0.62 ? '#00C875' : currentAuc >= 0.58 ? '#F59E0B' : '#EF4444';

    // Every 14 days label
    const labelIndices = [0, 14, 28, 42, 56, 70, 84, 89];

    return (
        <div>
            <h3 className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-2">
                Model AUC — Rolling 90 Days
            </h3>
            <div className="bg-bg-surface border border-border rounded-lg p-4">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
                    {/* Y-axis labels */}
                    {[0.4, 0.5, 0.6, 0.7, 0.8].map((v) => (
                        <g key={v}>
                            <text x={PAD_L - 5} y={toY(v) + 3} textAnchor="end" fill="#64748b" fontSize="9">
                                {v.toFixed(1)}
                            </text>
                            <line x1={PAD_L} y1={toY(v)} x2={W - PAD_R} y2={toY(v)} stroke="#1e293b" strokeWidth={0.5} />
                        </g>
                    ))}

                    {/* Threshold lines */}
                    <line x1={PAD_L} y1={toY(0.62)} x2={W - PAD_R} y2={toY(0.62)} stroke="#F59E0B" strokeWidth={1} strokeDasharray="6 3" />
                    <text x={W - PAD_R - 2} y={toY(0.62) - 4} textAnchor="end" fill="#F59E0B" fontSize="8">Warning 0.62</text>
                    <line x1={PAD_L} y1={toY(0.50)} x2={W - PAD_R} y2={toY(0.50)} stroke="#EF4444" strokeWidth={1} strokeDasharray="6 3" />
                    <text x={W - PAD_R - 2} y={toY(0.50) - 4} textAnchor="end" fill="#EF4444" fontSize="8">Retrain 0.50</text>

                    {/* Line */}
                    <path d={pathD} fill="none" stroke={lineColor} strokeWidth={1.5} />

                    {/* X-axis labels */}
                    {labelIndices.map((i) => (
                        <text key={i} x={toX(i)} y={H - 4} textAnchor="middle" fill="#64748b" fontSize="8">
                            {data[i]?.date}
                        </text>
                    ))}
                </svg>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Feature Drift Table                                                    */
/* ====================================================================== */
function driftStatusColor(ks: number): string {
    if (ks >= 0.40) return 'text-negative';
    if (ks >= 0.30) return 'text-negative';
    if (ks >= 0.20) return 'text-warning';
    if (ks >= 0.10) return 'text-text-muted';
    return 'text-positive';
}

function driftRowBg(ks: number): string {
    return ks >= 0.30 ? 'bg-negative/5' : '';
}

function FeatureDriftTable({ onRetrain }: { onRetrain: () => void }) {
    return (
        <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-gold text-sm uppercase font-semibold tracking-wider">Feature Drift Indicators</h3>
                <button
                    onClick={onRetrain}
                    className="px-4 py-1.5 bg-gold text-bg-dark text-sm font-semibold rounded cursor-pointer hover:opacity-90 transition-opacity"
                >
                    Trigger Retraining
                </button>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
                <div className="grid grid-cols-4 bg-bg-elevated text-[11px] uppercase tracking-wider text-text-muted font-semibold px-4 py-2">
                    <span>Feature Name</span>
                    <span>KS-Statistic</span>
                    <span>Status</span>
                    <span>Recommendation</span>
                </div>
                {FEATURE_DRIFT.map((f) => (
                    <div key={f.name} className={`grid grid-cols-4 px-4 py-3 border-t border-border text-sm ${driftRowBg(f.ks)}`}>
                        <span className="text-text-primary">{f.name}</span>
                        <span className={`tabular font-medium ${driftStatusColor(f.ks)}`}>{f.ks.toFixed(2)}</span>
                        <span className={`font-medium ${driftStatusColor(f.ks)}`}>{f.status}</span>
                        <span className="text-text-muted">{f.recommendation}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Model Version History                                                  */
/* ====================================================================== */
function ModelVersionHistory() {
    return (
        <div>
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-3">Model Version History</h3>
            <div className="border border-border rounded-lg overflow-hidden">
                <div className="grid grid-cols-6 bg-bg-elevated text-[11px] uppercase tracking-wider text-text-muted font-semibold px-4 py-2">
                    <span>Version</span>
                    <span>Trained On</span>
                    <span>AUC</span>
                    <span>Deployed</span>
                    <span>Promoted By</span>
                    <span>Status</span>
                </div>
                {MODEL_VERSIONS.map((v) => (
                    <div key={v.version} className={`grid grid-cols-6 px-4 py-3 border-t border-border text-sm items-center ${v.isCurrent ? 'bg-positive/5' : ''}`}>
                        <span className="text-text-primary font-medium">{v.version}</span>
                        <span className="tabular text-text-secondary">{v.trainedOn}</span>
                        <span className={`tabular font-medium ${v.auc >= 0.62 ? 'text-positive' : v.auc >= 0.58 ? 'text-warning' : 'text-negative'}`}>
                            {v.auc.toFixed(3)}
                        </span>
                        <span className="tabular text-text-secondary">{v.deployed}</span>
                        <span className="text-text-muted">{v.promotedBy}</span>
                        <span>
                            {v.isCurrent ? (
                                <span className="text-[10px] font-bold bg-positive/20 text-positive px-2 py-0.5 rounded">CURRENT</span>
                            ) : (
                                <span className="relative group inline-flex gap-2">
                                    <button disabled className="text-[10px] text-text-muted border border-border px-2 py-0.5 rounded cursor-not-allowed opacity-50">
                                        Promote
                                    </button>
                                    <button disabled className="text-[10px] text-text-muted border border-border px-2 py-0.5 rounded cursor-not-allowed opacity-50">
                                        Rollback
                                    </button>
                                    <span className="absolute bottom-full left-0 mb-1 hidden group-hover:block bg-bg-dark text-text-muted text-[10px] px-2 py-1 rounded whitespace-nowrap border border-border z-10">
                                        Feature requires backend
                                    </span>
                                </span>
                            )}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Retraining Modal                                                       */
/* ====================================================================== */
function RetrainingModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onCancel}>
            <div className="bg-bg-surface border border-border rounded-lg w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="px-6 py-4 border-b border-border">
                    <h2 className="text-lg font-semibold text-gold">Start Retraining for Model?</h2>
                </div>
                <div className="px-6 py-5">
                    <p className="text-text-primary text-sm">
                        This will queue a retraining job using the latest feature data. The current model will remain active until the new model is validated and promoted.
                    </p>
                </div>
                <div className="px-6 py-4 border-t border-border flex justify-end gap-3">
                    <button onClick={onCancel} className="px-4 py-2 text-text-muted text-sm hover:text-text-primary cursor-pointer">Cancel</button>
                    <button onClick={onConfirm} className="px-5 py-2 bg-gold text-bg-dark text-sm font-semibold rounded cursor-pointer hover:opacity-90 transition-opacity">Start</button>
                </div>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function ModelsPage() {
    const { toast } = useToast();
    const [showRetrainModal, setShowRetrainModal] = useState(false);

    const handleRetrain = useCallback(() => {
        setShowRetrainModal(false);
        toast({ type: 'INFO', title: 'Retraining Queued', message: 'Retraining job queued — estimated 20 minutes.' });
    }, [toast]);

    return (
        <LayoutA>
            <PageHeader title="MODEL PERFORMANCE" subtitle="Signal model metrics & diagnostics" />

            <div className="mt-6">
                {/* KPI Row */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    {MODEL_KPIS.map((kpi) => (
                        <KpiCard
                            key={kpi.label}
                            label={kpi.label}
                            value={kpi.value}
                            valueColor={kpi.color || '#F1F5F9'}
                        />
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
                    <div className="lg:col-span-2">
                        <ScoreDistributionChart />
                    </div>
                    <div className="lg:col-span-3">
                        <AucTimelineChart />
                    </div>
                </div>

                <FeatureDriftTable onRetrain={() => setShowRetrainModal(true)} />
                <ModelVersionHistory />
            </div>

            {showRetrainModal && (
                <RetrainingModal onConfirm={handleRetrain} onCancel={() => setShowRetrainModal(false)} />
            )}
        </LayoutA>
    );
}
