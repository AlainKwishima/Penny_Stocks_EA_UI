'use client';

import { useEffect, useRef, useState } from 'react';
import Skeleton from './Skeleton';

interface PriceCellProps {
    value: number;
    prevValue?: number;
    decimals?: number;
    prefix?: string;
    isLoading?: boolean;
}

export default function PriceCell({
    value,
    prevValue,
    decimals = 2,
    prefix = '$',
    isLoading = false,
}: PriceCellProps) {
    const prevRef = useRef(prevValue ?? value);
    const [flashClass, setFlashClass] = useState('');
    const [textColor, setTextColor] = useState('text-text-primary');
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const prev = prevRef.current;
        prevRef.current = value;

        if (prev === value) return;

        if (timerRef.current) clearTimeout(timerRef.current);

        if (value > prev) {
            setFlashClass('animate-tick-up');
            setTextColor('text-positive');
        } else {
            setFlashClass('animate-tick-down');
            setTextColor('text-negative');
        }

        timerRef.current = setTimeout(() => {
            setFlashClass('');
            setTextColor('text-text-primary');
        }, 1000);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [value]);

    if (isLoading) {
        return <Skeleton width="80px" height="18px" variant="rect" />;
    }

    const srDirection = value > (prevValue ?? value) ? ' (increased)' : value < (prevValue ?? value) ? ' (decreased)' : '';

    return (
        <span
            className={`tabular font-medium ${flashClass} ${textColor} transition-colors`}
            aria-live="polite"
            aria-atomic="true"
        >
            <span className="sr-only">Price: </span>
            {prefix}{value.toFixed(decimals)}
            <span className="sr-only">{srDirection}</span>
        </span>
    );
}
