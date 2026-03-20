'use client';

import Skeleton from './Skeleton';
import { PSAA_COLORS } from '@/lib/psaa/tokens';

interface KpiCardProps {
    label: string;
    value: string | number;
    valueColor?: string;
    change?: { absolute: number; percent: number };
    secondary?: { label: string; value: string }[];
    isLive?: boolean;
    isLoading?: boolean;
    onClick?: () => void;
}

function autoColorClass(change?: { absolute: number; percent: number }): string {
    if (!change) return 'text-text-primary';
    if (change.absolute > 0) return 'text-positive';
    if (change.absolute < 0) return 'text-negative';
    return 'text-text-primary';
}

function formatChange(n: number): string {
    const prefix = n > 0 ? '+' : '';
    return prefix + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function KpiCard({
    label,
    value,
    valueColorClass, // Renamed from valueColor
    change,
    secondary,
    isLive,
    isLoading,
    onClick,
}: KpiCardProps & { valueColorClass?: string }) {
    const colorClass = valueColorClass ?? autoColorClass(change);
    const arrow = change ? (change.absolute > 0 ? '▲' : change.absolute < 0 ? '▼' : '') : '';

    if (isLoading) {
        return (
            <div className="bg-bg-surface border border-border rounded-lg p-5 min-w-[200px] h-36">
                <Skeleton width="60px" height="12px" variant="rect" className="mb-3" />
                <Skeleton width="120px" height="32px" variant="rect" className="mb-2" />
                <Skeleton width="90px" height="14px" variant="rect" className="mb-3" />
                <div className="border-t border-border my-3" />
                <div className="grid grid-cols-2 gap-2">
                    <Skeleton width="100%" height="12px" variant="rect" />
                    <Skeleton width="100%" height="12px" variant="rect" />
                </div>
            </div>
        );
    }

    return (
        <div
            className={`bg-bg-surface border border-border rounded-lg p-5 min-w-[200px] h-36 transition-all duration-fast relative ${onClick ? 'hover:border-gold hover:shadow-glow-gold cursor-pointer' : ''
                }`}
            onClick={onClick}
        >
            {/* Live dot */}
            {isLive && (
                <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-positive animate-pulse-live" />
            )}

            {/* Label */}
            <div className="text-[11px] uppercase tracking-widest text-text-muted font-semibold mb-1">
                {label}
            </div>

            {/* Value */}
            <div className={`font-display text-4xl font-bold ${colorClass}`}>
                {value}
            </div>

            {/* Change row */}
            {change && (
                <div className={`text-sm mt-0.5 ${colorClass}`}>
                    {arrow} {formatChange(change.absolute)} ({formatChange(change.percent)}%)
                </div>
            )}

            {/* Secondary */}
            {secondary && secondary.length > 0 && (
                <>
                    <div className="border-t border-border my-3" />
                    <div className="grid grid-cols-2 gap-2">
                        {secondary.map((s) => (
                            <div key={s.label}>
                                <div className="text-text-muted text-xs">{s.label}</div>
                                <div className="tabular text-sm text-text-primary">{s.value}</div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
