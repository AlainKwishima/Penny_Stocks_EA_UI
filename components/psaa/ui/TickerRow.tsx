'use client';

import { type SignalLevel, SIGNAL_STYLES } from '@/lib/psaa/tokens';
import SignalBadge from './SignalBadge';
import PriceCell from './PriceCell';
import PumpBar from './PumpBar';
import Sparkline from './Sparkline';
import { useAppState } from '@/lib/psaa/store/appStore';

export interface TickerData {
    symbol: string;
    companyName: string;
    price: number;
    prevPrice?: number;
    changePercent: number;
    volume: number;
    volumeRatio: number;
    sentiment?: number;
    pumpProbability?: number;
    compositeScore: number;
    signalLevel: SignalLevel;
    float?: number;
    catalystType?: string;
    signalAge?: string;
    sparklineData?: number[];
    isOnWatchlist?: boolean;
}

interface TickerRowProps {
    data: TickerData;
    variant?: 'standard' | 'compact';
    isSelected?: boolean;
    onSelect?: () => void;
    onWatchlistToggle?: () => void;
    onDetailOpen?: () => void;
}

function abbreviateVol(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
    return String(n);
}

const changeColorClass = (pct: number) => {
    return pct > 0 ? 'text-positive' : pct < 0 ? 'text-negative' : 'text-text-muted';
};

const sentimentColorClass = (s: number) => {
    if (s > 0.3) return 'text-positive';
    if (s < -0.3) return 'text-negative';
    return 'text-text-muted';
};

const volRatioClass = (r: number) => {
    if (r > 5) return 'text-text-primary font-bold';
    if (r > 3) return 'text-warning';
    return 'text-text-faint';
};

// Removed ageClass

export default function TickerRow({
    data,
    variant = 'standard',
    isSelected = false,
    onSelect,
    onWatchlistToggle,
    onDetailOpen,
}: TickerRowProps) {
    const h = variant === 'compact' ? 'h-11' : 'h-14';

    const baseClasses = `group flex items-center gap-0 border-b border-border transition-all duration-fast ${h}`;
    const stateClasses = isSelected
        ? 'bg-signal-watchlist-bg border-l-4 border-l-gold'
        : 'bg-transparent border-l-2 border-l-transparent hover:bg-bg-elevated hover:border-l-4 hover:border-l-gold';

    const signalStyle = SIGNAL_STYLES[data.signalLevel];
    const { livePrices } = useAppState();
    const currentPrice = livePrices[data.symbol] || data.price;

    return (
        <div
            className={`${baseClasses} ${stateClasses}`}
            onClick={onSelect}
            role="row"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect?.();
                }
            }}
            aria-label={`Row for ${data.symbol}, ${data.companyName}`}
        >
            {/* Signal */}
            <div className="w-[100px] px-2 shrink-0">
                <SignalBadge level={data.signalLevel} size="sm" />
            </div>

            {/* Ticker */}
            <div className="w-[80px] shrink-0 font-display text-sm font-bold text-gold truncate px-1">
                {data.symbol}
            </div>

            {/* Company */}
            <div className="w-[160px] shrink-0 text-text-muted text-sm truncate px-1">
                {data.companyName}
            </div>

            {/* Price */}
            <div className="w-[80px] shrink-0 px-1">
                <PriceCell value={currentPrice} prevValue={data.prevPrice} />
            </div>

            {/* Change % */}
            <div className={`w-[80px] shrink-0 tabular text-sm px-1 ${changeColorClass(data.changePercent)}`}>
                <span aria-hidden="true">{data.changePercent > 0 ? '▲' : data.changePercent < 0 ? '▼' : ''}</span>
                <span className="sr-only">{data.changePercent > 0 ? 'Up ' : data.changePercent < 0 ? 'Down ' : ''}</span>
                {' '}{Math.abs(data.changePercent).toFixed(2)}%
            </div>

            {/* Volume */}
            <div className="w-[80px] shrink-0 tabular text-sm text-text-muted px-1">
                {abbreviateVol(data.volume)}
            </div>

            {/* Vol Ratio */}
            <div
                className={`w-[70px] shrink-0 tabular text-sm px-1 ${volRatioClass(data.volumeRatio)}`}
            >
                {data.volumeRatio.toFixed(1)}x
            </div>

            {/* Sentiment */}
            <div
                className={`w-[70px] shrink-0 tabular text-sm px-1 hidden lg:block ${data.sentiment !== undefined ? sentimentColorClass(data.sentiment) : 'text-text-muted'}`}
            >
                {data.sentiment !== undefined ? data.sentiment.toFixed(2) : '—'}
            </div>

            {/* Pump */}
            <div className="w-[70px] shrink-0 px-1">
                {data.pumpProbability !== undefined ? (
                    <PumpBar probability={data.pumpProbability} compact />
                ) : (
                    <span className="text-text-faint text-xs">—</span>
                )}
            </div>

            {/* Composite Score */}
            <div
                className="w-[50px] shrink-0 tabular text-base font-bold px-1 text-center"
                style={{ color: signalStyle.text }}
            >
                {data.compositeScore}
            </div>

            {/* Age */}
            <div className="w-[50px] shrink-0 text-text-muted text-xs px-1 hidden lg:block">
                {data.signalAge ?? '—'}
            </div>

            {/* Sparkline */}
            <div className="w-[64px] shrink-0 px-1">
                {data.sparklineData ? (
                    <Sparkline data={data.sparklineData} />
                ) : (
                    <span className="text-text-faint text-xs">—</span>
                )}
            </div>

            {/* Actions */}
            <div className="w-[80px] shrink-0 flex items-center gap-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-fast">
                <button
                    onClick={(e) => { e.stopPropagation(); onDetailOpen?.(); }}
                    className="text-text-muted hover:text-gold text-sm cursor-pointer"
                    title="View detail"
                    aria-label={`View details for ${data.symbol}`}
                >
                    →
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onWatchlistToggle?.(); }}
                    className="text-text-muted hover:text-gold text-sm cursor-pointer"
                    title="Toggle watchlist"
                    aria-label={data.isOnWatchlist ? `Remove ${data.symbol} from watchlist` : `Add ${data.symbol} to watchlist`}
                >
                    {data.isOnWatchlist ? '★' : '☆'}
                </button>
                <button
                    className="text-text-muted hover:text-gold text-sm cursor-pointer"
                    title="Chart"
                    aria-label={`View chart for ${data.symbol}`}
                >
                    📈
                </button>
            </div>
        </div>
    );
}
