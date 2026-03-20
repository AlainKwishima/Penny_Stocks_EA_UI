'use client';

import React from 'react';

interface EmptyStateProps {
    title: string;
    description: string;
    action?: React.ReactNode;
    icon?: string;
}

export default function EmptyState({ title, description, action, icon }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="w-16 h-16 rounded-full bg-bg-elevated border border-border flex items-center justify-center text-3xl mb-6 shadow-glow-gold/10">
                {icon || '📭'}
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2 font-display uppercase tracking-wide">
                {title}
            </h3>
            <p className="text-text-muted max-w-sm mb-8 leading-relaxed">
                {description}
            </p>
            {action && (
                <div className="mt-2">
                    {action}
                </div>
            )}
        </div>
    );
}
