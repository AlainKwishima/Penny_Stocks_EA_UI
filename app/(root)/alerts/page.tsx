'use client';

import { useState, useCallback } from 'react';
import LayoutC from '@/components/psaa/layouts/LayoutC';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { useToast } from '@/components/psaa/ui/ToastProvider';
import {
    DEFAULT_CHANNELS,
    DEFAULT_ALERT_MATRIX,
    DEFAULT_RATE_LIMITS,
    ALERT_PRESETS,
    type ChannelConfig,
    type ChannelKey,
    type AlertEvent,
    type RateLimitConfig,
} from '@/lib/psaa/risk-alert-data';

/* ====================================================================== */
/*  Toggle Switch                                                          */
/* ====================================================================== */
function Toggle({
    checked,
    onChange,
    size = 'md',
}: {
    checked: boolean;
    onChange: (v: boolean) => void;
    size?: 'sm' | 'md';
}) {
    const h = size === 'sm' ? 'h-4 w-8' : 'h-5 w-10';
    const dot = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4';
    const translate = size === 'sm' ? 'translate-x-4' : 'translate-x-5';

    return (
        <button
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`${h} relative inline-flex shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${checked ? 'bg-gold' : 'bg-border'
                }`}
        >
            <span
                className={`${dot} pointer-events-none inline-block rounded-full bg-white shadow-sm transition-transform ${checked ? translate : 'translate-x-0'
                    }`}
            />
        </button>
    );
}

/* ====================================================================== */
/*  Column 1 — Channel Configuration                                       */
/* ====================================================================== */
function ChannelColumn({
    channels,
    setChannels,
}: {
    channels: ChannelConfig[];
    setChannels: React.Dispatch<React.SetStateAction<ChannelConfig[]>>;
}) {
    const toggleChannel = (key: ChannelKey) => {
        setChannels((prev) =>
            prev.map((ch) => (ch.key === key ? { ...ch, enabled: !ch.enabled } : ch))
        );
    };

    return (
        <div>
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-4">Channels</h3>
            <div className="space-y-3">
                {channels.map((ch) => (
                    <div key={ch.key} className="bg-bg-surface border border-border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="flex items-center gap-2 text-text-primary font-medium">
                                <span>{ch.icon}</span> {ch.name}
                            </span>
                            <Toggle checked={ch.enabled} onChange={() => toggleChannel(ch.key)} />
                        </div>

                        {ch.placeholder && (
                            <div className="mb-2">
                                <input
                                    type="text"
                                    value={ch.credential}
                                    readOnly
                                    className="w-full px-3 py-1.5 bg-bg-elevated border border-border rounded text-text-muted text-sm"
                                    placeholder={ch.placeholder}
                                />
                            </div>
                        )}

                        <div className="relative group">
                            <button
                                disabled
                                className="text-xs text-text-muted bg-bg-elevated border border-border px-3 py-1 rounded cursor-not-allowed opacity-50"
                            >
                                Send Test
                            </button>
                            <span className="absolute bottom-full left-0 mb-1 hidden group-hover:block bg-bg-dark text-text-muted text-[10px] px-2 py-1 rounded whitespace-nowrap border border-border">
                                Feature requires backend
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Column 2 — Alert Event Matrix                                          */
/* ====================================================================== */
const CHANNEL_KEYS: ChannelKey[] = ['TG', 'DC', 'EM', 'SM', 'UI'];

function MatrixColumn({
    matrix,
    setMatrix,
    onSave,
}: {
    matrix: AlertEvent[];
    setMatrix: React.Dispatch<React.SetStateAction<AlertEvent[]>>;
    onSave: () => void;
}) {
    const toggleCell = (eventId: string, channel: ChannelKey) => {
        setMatrix((prev) =>
            prev.map((ev) =>
                ev.id === eventId
                    ? { ...ev, channels: { ...ev.channels, [channel]: !ev.channels[channel] } }
                    : ev
            )
        );
    };

    return (
        <div>
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-4">Alert Matrix</h3>
            <div className="border border-border rounded-lg overflow-hidden">
                {/* Header */}
                <div className="grid bg-bg-elevated px-3 py-2" style={{ gridTemplateColumns: '1fr repeat(5, 40px)' }}>
                    <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold">Event</span>
                    {CHANNEL_KEYS.map((k) => (
                        <span key={k} className="text-[11px] uppercase tracking-wider text-text-muted font-semibold text-center">
                            {k}
                        </span>
                    ))}
                </div>

                {/* Rows */}
                {matrix.map((ev) => (
                    <div
                        key={ev.id}
                        className="grid px-3 py-2 border-t border-border hover:bg-bg-elevated/50 transition-colors items-center"
                        style={{ gridTemplateColumns: '1fr repeat(5, 40px)' }}
                    >
                        <span className="text-text-primary text-sm truncate pr-2">{ev.label}</span>
                        {CHANNEL_KEYS.map((ch) => (
                            <div key={ch} className="flex justify-center">
                                <Toggle
                                    checked={ev.channels[ch]}
                                    onChange={() => toggleCell(ev.id, ch)}
                                    size="sm"
                                />
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <button
                onClick={onSave}
                className="mt-4 w-full py-2 bg-gold text-bg-dark font-semibold text-sm rounded cursor-pointer hover:opacity-90 transition-opacity"
            >
                Save Matrix
            </button>
        </div>
    );
}

/* ====================================================================== */
/*  Column 3 — Rate Limits & Presets                                       */
/* ====================================================================== */
function RateLimitsColumn({
    config,
    setConfig,
    onSave,
    onPreset,
}: {
    config: RateLimitConfig;
    setConfig: React.Dispatch<React.SetStateAction<RateLimitConfig>>;
    onSave: () => void;
    onPreset: (preset: string) => void;
}) {
    const selectClass =
        'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none cursor-pointer';
    const inputClass =
        'w-full bg-bg-elevated border border-border text-text-primary text-sm px-3 py-2 rounded focus:border-gold focus:outline-none tabular';
    const labelClass = 'text-text-muted text-xs uppercase block mb-1';

    return (
        <div>
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-4">Rate Limits</h3>

            <div className="space-y-4 mb-6">
                {/* Same ticker cooldown */}
                <div>
                    <label className={labelClass}>Same ticker cooldown</label>
                    <select
                        className={selectClass}
                        value={config.tickerCooldown}
                        onChange={(e) => setConfig((prev) => ({ ...prev, tickerCooldown: e.target.value }))}
                    >
                        {['30min', '1h', '2h', '4h', '8h', '24h'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                        ))}
                    </select>
                </div>

                {/* Max alerts per hour */}
                <div>
                    <label className={labelClass}>Max alerts per hour</label>
                    <input
                        type="number"
                        min={5}
                        max={50}
                        value={config.maxAlertsPerHour}
                        onChange={(e) => setConfig((prev) => ({ ...prev, maxAlertsPerHour: Number(e.target.value) }))}
                        className={inputClass}
                    />
                </div>

                {/* Quiet hours */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className={labelClass}>Quiet hours start</label>
                        <input
                            type="time"
                            value={config.quietStart}
                            onChange={(e) => setConfig((prev) => ({ ...prev, quietStart: e.target.value }))}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Quiet hours end</label>
                        <input
                            type="time"
                            value={config.quietEnd}
                            onChange={(e) => setConfig((prev) => ({ ...prev, quietEnd: e.target.value }))}
                            className={inputClass}
                        />
                    </div>
                </div>

                {/* After-hours alerts */}
                <div>
                    <label className={labelClass}>After-hours alerts</label>
                    <select
                        className={selectClass}
                        value={config.afterHours}
                        onChange={(e) => setConfig((prev) => ({ ...prev, afterHours: e.target.value as RateLimitConfig['afterHours'] }))}
                    >
                        {['Immediate', 'Queued', 'Disabled'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                        ))}
                    </select>
                </div>

                {/* Pre-market deliver at */}
                <div>
                    <label className={labelClass}>Pre-market deliver at</label>
                    <input
                        type="time"
                        value={config.preMarketDeliverAt}
                        onChange={(e) => setConfig((prev) => ({ ...prev, preMarketDeliverAt: e.target.value }))}
                        className={inputClass}
                    />
                </div>
            </div>

            <button
                onClick={onSave}
                className="w-full py-2 bg-gold text-bg-dark font-semibold text-sm rounded cursor-pointer hover:opacity-90 transition-opacity mb-6"
            >
                Save Rate Limits
            </button>

            {/* Saved Alert Presets */}
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-3">Saved Alert Presets</h3>
            <div className="space-y-2">
                {ALERT_PRESETS.map((preset) => (
                    <button
                        key={preset.name}
                        onClick={() => onPreset(preset.name)}
                        className="w-full bg-bg-surface border border-border rounded-lg p-3 text-left cursor-pointer hover:border-gold transition-colors group"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <span>{preset.icon}</span>
                            <span className="text-text-primary font-medium text-sm group-hover:text-gold transition-colors">
                                {preset.name}
                            </span>
                        </div>
                        <p className="text-text-muted text-xs">{preset.description}</p>
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function AlertsPage() {
    const { toast } = useToast();
    const [channels, setChannels] = useState(DEFAULT_CHANNELS);
    const [matrix, setMatrix] = useState(DEFAULT_ALERT_MATRIX);
    const [rateConfig, setRateConfig] = useState(DEFAULT_RATE_LIMITS);

    const handleSaveMatrix = useCallback(() => {
        toast({ type: 'INFO', title: 'Matrix Saved', message: 'Alert routing matrix has been updated.' });
    }, [toast]);

    const handleSaveRateLimits = useCallback(() => {
        toast({ type: 'INFO', title: 'Rate Limits Saved', message: 'Rate limiting configuration updated.' });
    }, [toast]);

    const handlePreset = useCallback((name: string) => {
        toast({ type: 'INFO', title: 'Preset Loaded', message: `"${name}" preset applied to matrix.` });
    }, [toast]);

    return (
        <div>
            <div className="px-6 pt-6">
                <PageHeader title="ALERT CONFIGURATION" subtitle="Notification routing & rate limiting" />
            </div>
            <LayoutC
                col1={<ChannelColumn channels={channels} setChannels={setChannels} />}
                col2={<MatrixColumn matrix={matrix} setMatrix={setMatrix} onSave={handleSaveMatrix} />}
                col3={
                    <RateLimitsColumn
                        config={rateConfig}
                        setConfig={setRateConfig}
                        onSave={handleSaveRateLimits}
                        onPreset={handlePreset}
                    />
                }
            />
        </div>
    );
}
