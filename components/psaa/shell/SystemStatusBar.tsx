'use client';

import { useState, useEffect } from 'react';
import { useHalt } from './HaltContext';
import { type SystemStatus } from '@/lib/psaa/store/appStore';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
type ServiceStatus = 'OK' | 'DELAYED' | 'DOWN';
type ModelStatus = 'READY' | 'LOADING' | 'ERROR';
type RiskStatus = 'ACTIVE' | 'HALTED';


import { useAppState } from '@/lib/psaa/store/appStore';

export function useSystemStatus(): SystemStatus {
    const { systemStatus } = useAppState();
    const { isHalted } = useHalt();
    return {
        ...systemStatus,
        riskEngineStatus: isHalted ? 'HALTED' : systemStatus.riskEngineStatus,
    };
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const statusColor = (s: string) => {
    switch (s) {
        case 'OK':
        case 'READY':
        case 'ACTIVE':
            return 'text-positive';
        case 'DELAYED':
        case 'LAG':
        case 'LOADING':
            return 'text-warning';
        default:
            return 'text-negative';
    }
};

function StatusChip({ label, value }: { label: string; value: string }) {
    return (
        <span className="inline-flex items-center gap-1">
            <span className="text-text-faint">{label}:</span>
            <span className={`font-semibold ${statusColor(value)}`}>{value}</span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/*  Market Time Hook                                                   */
/* ------------------------------------------------------------------ */
function useMarketTime() {
    const [timeStr, setTimeStr] = useState('09:30 ET');
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York',
                hour: '2-digit', minute: '2-digit', hour12: false
            });
            const dayFormatter = new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York', weekday: 'short'
            });

            const day = dayFormatter.format(now);
            const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);

            const parts = formatter.formatToParts(now);
            const h = parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10);
            const m = parseInt(parts.find(p => p.type === 'minute')?.value || '0', 10);

            const timeVal = h * 60 + m;
            // Market open 9:30 AM to 4:00 PM EST
            const open = isWeekday && timeVal >= 9 * 60 + 30 && timeVal < 16 * 60;

            setTimeStr(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ET`);
            setIsOpen(open);
        };

        updateTime();
        const interval = setInterval(updateTime, 10000);
        return () => clearInterval(interval);
    }, []);

    return { timeStr, isOpen };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function SystemStatusBar() {
    const status = useSystemStatus();
    const { timeStr, isOpen } = useMarketTime();

    /* ---- HALTED override ---- */
    if (status.riskEngineStatus === 'HALTED') {
        return (
            <div className="fixed top-0 inset-x-0 z-50 h-8 bg-negative flex items-center justify-center font-mono-data text-xs font-bold text-white select-none">
                ⏸ TRADING HALTED — ALL NEW POSITIONS BLOCKED
            </div>
        );
    }

    return (
        <div className="fixed top-0 inset-x-0 z-50 h-8 bg-bg-dark border-b border-border flex items-center justify-between px-4 font-mono-data text-xs text-text-muted select-none">
            {/* Left side */}
            <div className="flex items-center gap-3">
                {status.isLive && (
                    <span className="flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-pulse-live absolute inline-flex h-full w-full rounded-full bg-positive opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-positive" />
                        </span>
                        <span className="font-semibold text-positive">LIVE</span>
                    </span>
                )}

                <span className="text-border">|</span>

                <StatusChip label="Polygon" value={status.polygonStatus} />
                <StatusChip label="Kafka" value={status.kafkaStatus} />
                <StatusChip label="Models" value={status.modelsStatus} />
                <StatusChip label="Risk" value={status.riskEngineStatus} />
            </div>

            {/* Right side */}
            <div className="flex items-center gap-4">
                <span>
                    <span className="text-text-faint">Market: </span>
                    <span className={isOpen ? 'text-positive' : 'text-text-muted'}>
                        {timeStr} {isOpen ? '● OPEN' : '○ CLOSED'}
                    </span>
                </span>
                <span>
                    <span className="text-text-faint">Signals/hr: </span>
                    <span className="text-gold font-semibold">{status.signalsPerHour}</span>
                </span>
            </div>
        </div>
    );
}
