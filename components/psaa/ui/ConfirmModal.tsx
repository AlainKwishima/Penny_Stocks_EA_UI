'use client';

import React, { useState, useEffect } from 'react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'primary' | 'destructive' | 'positive';
    countdown?: number;
    icon?: React.ReactNode;
}

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'primary',
    countdown = 0,
    icon,
}: ConfirmModalProps) {
    const [timer, setTimer] = useState(countdown);

    useEffect(() => {
        if (!isOpen) {
            setTimer(countdown);
            return;
        }
        if (timer <= 0) return;

        const interval = setInterval(() => {
            setTimer((t) => t - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [isOpen, timer, countdown]);

    if (!isOpen) return null;

    const variantStyles = {
        primary: {
            border: 'border-border',
            title: 'text-text-primary',
            button: 'bg-gold text-bg-dark hover:brightness-110',
        },
        destructive: {
            border: 'border-negative',
            title: 'text-negative',
            button: 'bg-negative text-white hover:opacity-90',
        },
        positive: {
            border: 'border-positive',
            title: 'text-positive',
            button: 'bg-positive text-white hover:opacity-90',
        },
    };

    const s = variantStyles[variant];

    return (
        <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
            <div
                className={`bg-bg-surface border ${s.border} rounded-lg w-full max-w-md shadow-xl overflow-hidden animate-in zoom-in-95 duration-200`}
                onClick={(e) => e.stopPropagation()}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                aria-describedby="modal-description"
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-border flex items-center gap-3">
                    {icon && <span className="text-xl">{icon}</span>}
                    <h2 id="modal-title" className={`text-lg font-bold font-display uppercase tracking-wide ${s.title}`}>
                        {title}
                    </h2>
                </div>

                {/* Body */}
                <div id="modal-description" className="px-6 py-6">
                    <div className="text-text-primary text-sm leading-relaxed">
                        {description}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-bg-elevated/30">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-text-muted text-sm font-semibold hover:text-text-primary cursor-pointer transition-colors"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={timer > 0}
                        className={`px-6 py-2 rounded text-sm font-bold transition-all shadow-lg ${s.button} ${timer > 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                            }`}
                    >
                        {timer > 0 ? `${confirmLabel} (${timer})` : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
