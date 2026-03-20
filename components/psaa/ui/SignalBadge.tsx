'use client';

import { useEffect, useRef, useState } from 'react';
import { SIGNAL_STYLES, type SignalLevel } from '@/lib/psaa/tokens';

const LEVEL_CONFIG: Record<SignalLevel, { icon: string; label: string }> = {
    STRONG_BUY: { icon: '▲▲', label: 'STRONG BUY' },
    BUY: { icon: '▲', label: 'BUY' },
    WATCHLIST: { icon: '◉', label: 'WATCHLIST' },
    NEUTRAL: { icon: '—', label: 'NEUTRAL' },
    CAUTION: { icon: '▽', label: 'CAUTION' },
    AVOID: { icon: '✕', label: 'AVOID' },
    PUMP: { icon: '⚠', label: 'PUMP RISK' },
    HALTED: { icon: '⏸', label: 'HALTED' },
};

const SIZE_CLASSES = {
    sm: 'h-6 px-2 text-[11px]',
    md: 'h-7 px-3 text-xs',
    lg: 'h-9 px-4 text-sm',
} as const;

interface SignalBadgeProps {
    level: SignalLevel;
    score?: number;
    size?: 'sm' | 'md' | 'lg';
    animate?: boolean;
}

export default function SignalBadge({ level, score, size = 'md', animate = false }: SignalBadgeProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const [animClass, setAnimClass] = useState('');

    useEffect(() => {
        if (animate) {
            setAnimClass('animate-badge-pop');
            const timer = setTimeout(() => setAnimClass(''), 400);
            return () => clearTimeout(timer);
        }
    }, [animate]);

    const style = SIGNAL_STYLES[level];
    const config = LEVEL_CONFIG[level];

    const glowShadow =
        size === 'lg' && level === 'STRONG_BUY'
            ? '0 0 12px rgba(0,200,117,0.3)'
            : size === 'lg' && level === 'PUMP'
                ? '0 0 16px rgba(168,85,247,0.4)'
                : undefined;

    const ariaLabel = `Signal level: ${config.label}${score !== undefined ? `, score ${score} out of 100` : ''}`;

    return (
        <span
            ref={ref}
            title={ariaLabel}
            aria-label={ariaLabel}
            className={`inline-flex items-center gap-1 rounded font-semibold uppercase tracking-wide select-none ${SIZE_CLASSES[size]} ${animClass}`}
            style={{
                color: style.text,
                backgroundColor: style.bg,
                border: `1px ${level === 'HALTED' ? 'dashed' : 'solid'} ${style.border}`,
                boxShadow: glowShadow,
            }}
        >
            <span>{config.icon}</span>
            {score !== undefined && <span className="tabular">{score}</span>}
            <span>{config.label}</span>
        </span>
    );
}
