'use client';

import { useEffect } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';

export default function ErrorBoundary({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('Caught by root ErrorBoundary:', error);
    }, [error]);

    return (
        <LayoutA>
            <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                <div className="text-negative text-5xl mb-4">⚠</div>
                <h2 className="text-2xl font-display text-text-primary mb-2">Something went wrong</h2>
                <div className="text-sm text-text-muted mb-8 max-w-xl text-center font-mono-data bg-bg-elevated p-4 rounded border border-border overflow-x-auto">
                    {error.message || 'An unexpected UI or rendering error occurred.'}
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => reset()}
                        className="bg-gold text-bg-dark font-semibold py-2 px-6 rounded cursor-pointer hover:brightness-110 transition-all"
                    >
                        Try again
                    </button>
                    <button
                        onClick={() => window.location.href = '/'}
                        className="bg-bg-surface border border-border text-text-primary font-semibold py-2 px-6 rounded cursor-pointer hover:border-gold transition-all"
                    >
                        Return Home
                    </button>
                </div>
            </div>
        </LayoutA>
    );
}
