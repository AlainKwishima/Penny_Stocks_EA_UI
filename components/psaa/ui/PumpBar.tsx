import { PSAA_COLORS } from '@/lib/psaa/tokens';

interface PumpBarProps {
    probability: number;
    compact?: boolean;
}

function getFillColor(p: number): string {
    if (p >= 0.75) return PSAA_COLORS.pump;
    if (p >= 0.60) return PSAA_COLORS.negative;
    if (p >= 0.40) return PSAA_COLORS.warning;
    if (p >= 0.20) return PSAA_COLORS.gold;
    return PSAA_COLORS.border;
}

function getPulseClass(p: number): string {
    if (p >= 0.60) return 'animate-pulse';
    if (p >= 0.40) return 'animate-pulse [animation-duration:2s]';
    return '';
}

export default function PumpBar({ probability, compact = false }: PumpBarProps) {
    const fill = getFillColor(probability);
    const pulseClass = getPulseClass(probability);
    const pct = Math.min(Math.max(probability, 0), 1) * 100;
    const glowShadow = probability >= 0.75 ? '0 0 8px rgba(168,85,247,0.4)' : undefined;

    return (
        <div className="flex items-center gap-1.5">
            <div className="w-[60px] h-2 rounded-full bg-border overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-fast ${pulseClass}`}
                    style={{
                        width: `${pct}%`,
                        backgroundColor: fill,
                        boxShadow: glowShadow,
                    }}
                />
            </div>
            {!compact && (
                <span className="text-[11px] tabular font-medium" style={{ color: fill }}>
                    {Math.round(pct)}%
                </span>
            )}
        </div>
    );
}
