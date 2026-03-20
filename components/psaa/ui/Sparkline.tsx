interface SparklineProps {
    data: number[];
    width?: number;
    height?: number;
    trend?: 'up' | 'down' | 'flat' | 'spike';
}

import { PSAA_COLORS } from '@/lib/psaa/tokens';

const TREND_STYLES = {
    up: { stroke: PSAA_COLORS.positive, fill: 'rgba(0,200,117,0.15)' },
    down: { stroke: PSAA_COLORS.negative, fill: 'rgba(255,77,77,0.12)' },
    flat: { stroke: PSAA_COLORS.textMuted, fill: 'rgba(100,116,139,0.10)' },
    spike: { stroke: PSAA_COLORS.gold, fill: 'rgba(240,165,0,0.15)' },
} as const;

function detectTrend(data: number[]): 'up' | 'down' | 'flat' | 'spike' {
    if (data.length < 6) return 'flat';
    const first3Avg = (data[0] + data[1] + data[2]) / 3;
    const last3Avg = (data[data.length - 1] + data[data.length - 2] + data[data.length - 3]) / 3;
    const ratio = last3Avg / first3Avg;

    if (ratio > 1.5) return 'spike';
    if (ratio > 1.05) return 'up';
    if (ratio < 0.95) return 'down';
    return 'flat';
}

export default function Sparkline({ data, width = 60, height = 24, trend }: SparklineProps) {
    if (!data || data.length < 2) {
        return <svg width={width} height={height} />;
    }

    const resolvedTrend = trend ?? detectTrend(data);
    const style = TREND_STYLES[resolvedTrend];

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const padding = 2;

    const points = data.map((v, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = padding + ((max - v) / range) * (height - padding * 2);
        return `${x},${y}`;
    });

    const linePoints = points.join(' ');
    const areaPoints = `0,${height} ${linePoints} ${width},${height}`;

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="block"
        >
            <polygon points={areaPoints} fill={style.fill} />
            <polyline
                points={linePoints}
                fill="none"
                stroke={style.stroke}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
