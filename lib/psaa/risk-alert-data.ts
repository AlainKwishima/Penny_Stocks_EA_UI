'use client';

import type { SignalLevel } from '@/lib/psaa/tokens';

/* ====================================================================== */
/*  RISK RULES                                                             */
/* ====================================================================== */

export type RuleStatus = 'OK' | 'BREACH' | 'HALTED';

export interface RiskRule {
    name: string;
    threshold: string;
    current: string;
    status: RuleStatus;
}

export const HARD_RULES: RiskRule[] = [
    { name: 'Max Single Position Size', threshold: '5%', current: '2.8%', status: 'OK' },
    { name: 'Max Daily Loss', threshold: '3%', current: '0.0%', status: 'OK' },
    { name: 'Max Drawdown', threshold: '15%', current: '2.3%', status: 'OK' },
    { name: 'Max Open Positions', threshold: '15', current: '7', status: 'OK' },
    { name: 'Max Sector Concentration', threshold: '30%', current: '12%', status: 'OK' },
    { name: 'Auto-Block Pump > 70%', threshold: 'AUTO', current: '12% max', status: 'OK' },
    { name: 'Auto-Block Going Concern', threshold: 'AUTO', current: '0 active', status: 'OK' },
];

export const SOFT_RULES: RiskRule[] = [
    { name: 'Preferred Max Positions', threshold: '10', current: '7', status: 'OK' },
    { name: 'Target Cash Reserve', threshold: '50%', current: '74.3%', status: 'OK' },
    { name: 'Max Correlated Tickers', threshold: '3', current: '1', status: 'OK' },
    { name: 'Avg Hold Time Warning', threshold: '> 5 days', current: '2.1 days', status: 'OK' },
];

/* ====================================================================== */
/*  HALT HISTORY                                                           */
/* ====================================================================== */

export interface HaltEvent {
    id: number;
    dateTime: string;
    reason: string;
    duration: string;
    triggeredBy: string;
    note: string;
}

export const MOCK_HALT_HISTORY: HaltEvent[] = [
    {
        id: 1,
        dateTime: '2026-02-20 09:42:15',
        reason: 'Manual Halt',
        duration: '45m',
        triggeredBy: 'User',
        note: 'Pre-FOMC caution',
    },
    {
        id: 2,
        dateTime: '2026-02-14 11:18:30',
        reason: 'Daily Loss Limit',
        duration: '4h 22m',
        triggeredBy: 'System',
        note: 'Max daily loss 3% breached',
    },
    {
        id: 3,
        dateTime: '2026-02-10 08:00:00',
        reason: 'Test Halt',
        duration: '2m',
        triggeredBy: 'User',
        note: 'System test',
    },
];

/* ====================================================================== */
/*  ALERT CHANNELS                                                         */
/* ====================================================================== */

export type ChannelKey = 'TG' | 'DC' | 'EM' | 'SM' | 'UI';

export interface ChannelConfig {
    key: ChannelKey;
    name: string;
    icon: string;
    enabled: boolean;
    credential: string; // masked value
    placeholder: string;
}

export const DEFAULT_CHANNELS: ChannelConfig[] = [
    { key: 'TG', name: 'Telegram', icon: '📨', enabled: true, credential: '•••••4829', placeholder: 'Bot API Token' },
    { key: 'DC', name: 'Discord', icon: '💬', enabled: true, credential: '•••••webhook', placeholder: 'Webhook URL' },
    { key: 'EM', name: 'Email', icon: '📧', enabled: false, credential: '', placeholder: 'Email Address' },
    { key: 'SM', name: 'SMS', icon: '📱', enabled: false, credential: '', placeholder: 'Phone Number' },
    { key: 'UI', name: 'Dashboard', icon: '🖥️', enabled: true, credential: 'built-in', placeholder: '' },
];

/* ====================================================================== */
/*  ALERT EVENT MATRIX                                                     */
/* ====================================================================== */

export interface AlertEvent {
    id: string;
    label: string;
    channels: Record<ChannelKey, boolean>;
}

export const DEFAULT_ALERT_MATRIX: AlertEvent[] = [
    { id: 'STRONG_BUY', label: 'Score ≥ 85 (Strong Buy)', channels: { TG: true, DC: true, EM: false, SM: false, UI: true } },
    { id: 'BUY', label: 'Score ≥ 70 (Buy)', channels: { TG: true, DC: true, EM: false, SM: false, UI: true } },
    { id: 'WATCHLIST', label: 'Score ≥ 55 (Watchlist)', channels: { TG: false, DC: true, EM: false, SM: false, UI: true } },
    { id: 'SCORE_DROP', label: 'Score drops (held stock)', channels: { TG: true, DC: true, EM: false, SM: true, UI: true } },
    { id: 'PUMP_ANY', label: 'Pump > 60% (any)', channels: { TG: true, DC: true, EM: false, SM: true, UI: true } },
    { id: 'PUMP_HELD', label: 'Pump > 75% (held)', channels: { TG: true, DC: true, EM: true, SM: true, UI: true } },
    { id: 'SEC_8K', label: 'SEC 8-K filing', channels: { TG: true, DC: true, EM: false, SM: false, UI: true } },
    { id: 'DILUTION', label: 'S-1/S-3 dilution', channels: { TG: true, DC: true, EM: true, SM: true, UI: true } },
    { id: 'SYSTEM_HALT', label: 'System HALT', channels: { TG: true, DC: true, EM: true, SM: true, UI: true } },
    { id: 'DAILY_DIGEST', label: 'Daily digest 4:30 PM', channels: { TG: false, DC: false, EM: true, SM: false, UI: false } },
    { id: 'MODEL_DRIFT', label: 'Model drift detected', channels: { TG: true, DC: true, EM: true, SM: false, UI: true } },
    { id: 'STOP_BREACH', label: 'Stop loss breach', channels: { TG: true, DC: true, EM: false, SM: true, UI: true } },
];

/* ====================================================================== */
/*  RATE LIMITS                                                            */
/* ====================================================================== */

export interface RateLimitConfig {
    tickerCooldown: string;
    maxAlertsPerHour: number;
    quietStart: string;
    quietEnd: string;
    afterHours: 'Immediate' | 'Queued' | 'Disabled';
    preMarketDeliverAt: string;
}

export const DEFAULT_RATE_LIMITS: RateLimitConfig = {
    tickerCooldown: '4h',
    maxAlertsPerHour: 20,
    quietStart: '22:00',
    quietEnd: '08:00',
    afterHours: 'Queued',
    preMarketDeliverAt: '08:30',
};

/* ====================================================================== */
/*  ALERT PRESETS                                                          */
/* ====================================================================== */

export interface AlertPreset {
    name: string;
    description: string;
    icon: string;
}

export const ALERT_PRESETS: AlertPreset[] = [
    { name: 'Morning Routine', description: 'Daily digest + Strong Buy only. Minimal noise.', icon: '🌅' },
    { name: 'Active Trading', description: 'All signals on TG + Discord. Full coverage.', icon: '⚡' },
    { name: 'Minimal', description: 'Dashboard only. HALT alerts on all channels.', icon: '🔇' },
];
