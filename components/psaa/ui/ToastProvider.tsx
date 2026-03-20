'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
type ToastType = 'STRONG_BUY' | 'BUY' | 'WATCHLIST' | 'INFO' | 'ERROR' | 'PUMP_ALERT' | 'SYSTEM_HALT';

interface ToastAction {
    label: string;
    onClick: () => void;
}

interface ToastItem {
    id: string;
    type: ToastType;
    title: string;
    message: string;
    duration: number | null; // null = manual dismiss
    action?: ToastAction;
    entering: boolean;
    exiting: boolean;
}

interface ToastInput {
    type: ToastType;
    title: string;
    message: string;
    duration?: number;
    action?: ToastAction;
}

interface ToastContextValue {
    toast: (input: ToastInput) => void;
}

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */
const AUTO_DISMISS: Record<ToastType, number | null> = {
    STRONG_BUY: 12000,
    BUY: 10000,
    WATCHLIST: 8000,
    INFO: 5000,
    ERROR: 10000,
    PUMP_ALERT: null,
    SYSTEM_HALT: null,
};

const STYLE_MAP: Record<ToastType, string> = {
    STRONG_BUY: 'border-l-4 border-l-positive bg-bg-surface',
    BUY: 'border-l-4 border-l-positive bg-bg-surface',
    WATCHLIST: 'border-l-4 border-l-gold bg-bg-surface',
    INFO: 'border-l-4 border-l-info bg-bg-surface',
    ERROR: 'border-l-4 border-l-negative bg-bg-surface',
    PUMP_ALERT: 'border-l-4 border-l-signal-pump bg-signal-pump-bg',
    SYSTEM_HALT: 'border-l-4 border-l-negative bg-signal-halted-bg',
};

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */
const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
    return ctx;
}

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */
let idCounter = 0;

export default function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

    const dismiss = useCallback((id: string) => {
        setToasts((prev) =>
            prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
        );
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 200);
    }, []);

    const toast = useCallback(
        (input: ToastInput) => {
            const id = `toast-${++idCounter}`;
            const duration = input.duration ?? AUTO_DISMISS[input.type];

            const item: ToastItem = {
                id,
                type: input.type,
                title: input.title,
                message: input.message,
                duration,
                action: input.action,
                entering: true,
                exiting: false,
            };

            setToasts((prev) => {
                const next = [item, ...prev];
                return next.slice(0, 5); // max 5
            });

            // Remove entering animation
            setTimeout(() => {
                setToasts((prev) =>
                    prev.map((t) => (t.id === id ? { ...t, entering: false } : t))
                );
            }, 50);

            // Auto-dismiss
            if (duration !== null) {
                const timer = setTimeout(() => dismiss(id), duration);
                timers.current.set(id, timer);
            }
        },
        [dismiss]
    );

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            timers.current.forEach((t) => clearTimeout(t));
        };
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}

            {/* Toast container */}
            <div className="fixed top-10 right-4 z-50 flex flex-col gap-2 w-[380px]">
                {toasts.map((t) => {
                    const isFullWidth = t.type === 'SYSTEM_HALT';
                    return (
                        <div
                            key={t.id}
                            className={`
                rounded-lg shadow-card border border-border p-4
                transition-all
                ${STYLE_MAP[t.type]}
                ${t.entering ? 'translate-x-full opacity-0' : t.exiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}
                ${isFullWidth ? 'w-full' : ''}
              `}
                            style={{
                                transitionDuration: t.exiting ? '200ms' : '250ms',
                            }}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold text-text-primary">{t.title}</div>
                                    <div className="text-xs text-text-muted mt-0.5">{t.message}</div>
                                    {t.action && (
                                        <button
                                            onClick={t.action.onClick}
                                            className="mt-2 text-xs font-semibold text-gold hover:text-gold-light cursor-pointer"
                                        >
                                            {t.action.label}
                                        </button>
                                    )}
                                </div>
                                <button
                                    onClick={() => dismiss(t.id)}
                                    className="text-text-faint hover:text-text-primary text-sm cursor-pointer shrink-0"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}
