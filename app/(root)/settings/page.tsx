'use client';

import LayoutC from '@/components/psaa/layouts/LayoutC';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { useSettings, type AppSettings } from '@/lib/psaa/store/useSettings';

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="bg-bg-elevated border border-border rounded-lg p-5 mb-4">
            <h2 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4 border-b border-border pb-2">
                {title}
            </h2>
            <div className="space-y-4">
                {children}
            </div>
        </div>
    );
}

function SelectControl<K extends keyof AppSettings>({
    label,
    settingKey,
    options,
    value,
    onChange
}: {
    label: string;
    settingKey: K;
    options: AppSettings[K][];
    value: AppSettings[K];
    onChange: (k: K, v: AppSettings[K]) => void;
}) {
    return (
        <div className="flex justify-between items-center">
            <label className="text-sm text-text-primary">{label}</label>
            <select
                className="bg-bg-surface border border-border text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none w-40"
                value={value as string}
                onChange={(e) => onChange(settingKey, e.target.value as AppSettings[K])}
            >
                {options.map((opt) => (
                    <option key={String(opt)} value={String(opt)}>{String(opt)}</option>
                ))}
            </select>
        </div>
    );
}

function ToggleControl({
    label,
    checked,
    onChange
}: {
    label: string;
    checked: boolean;
    onChange: (val: boolean) => void;
}) {
    return (
        <label className="flex justify-between items-center cursor-pointer">
            <span className="text-sm text-text-primary">{label}</span>
            <div className={`relative inline-flex items-center h-5 w-9 rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-bg-surface border border-border'}`}>
                <span className={`inline-block w-3 h-3 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-1'}`} />
            </div>
            {/* Hidden actual checkbox for a11y */}
            <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        </label>
    );
}

function NumberControl<K extends keyof AppSettings>({
    label,
    settingKey,
    value,
    onChange,
    step = 1,
    min = 0,
    max,
    unit
}: {
    label: string;
    settingKey: K;
    value: number;
    onChange: (k: K, v: number) => void;
    step?: number;
    min?: number;
    max?: number;
    unit?: string;
}) {
    return (
        <div className="flex justify-between items-center">
            <label className="text-sm text-text-primary">{label}</label>
            <div className="relative">
                <input
                    type="number"
                    className="bg-bg-surface border border-border text-sm px-3 py-1.5 rounded focus:border-gold focus:outline-none w-28 tabular"
                    value={value}
                    step={step}
                    min={min}
                    max={max}
                    onChange={(e) => onChange(settingKey, Number(e.target.value) as any)}
                />
                {unit && <span className="absolute right-3 top-1.5 text-text-muted text-sm pointer-events-none">{unit}</span>}
            </div>
        </div>
    );
}

export default function SettingsPage() {
    const { settings, updateSetting, resetSettings, isLoaded } = useSettings();

    if (!isLoaded) return null;

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <PageHeader title="SETTINGS" subtitle="Application preferences & defaults" />

            <div className="flex-1 overflow-y-auto">
                <LayoutC
                    col1={
                        <SettingsGroup title="Display Preferences">
                            <SelectControl
                                label="Theme"
                                settingKey="theme"
                                value={settings.theme}
                                options={['Dark', 'Light', 'System']}
                                onChange={updateSetting}
                            />
                            <SelectControl
                                label="Color Blind Mode"
                                settingKey="colorBlindMode"
                                value={settings.colorBlindMode}
                                options={['None', 'Deuteranopia', 'Protanopia']}
                                onChange={updateSetting}
                            />
                            <ToggleControl
                                label="Reduce Motion"
                                checked={settings.reduceMotion}
                                onChange={(val) => updateSetting('reduceMotion', val)}
                            />
                            <SelectControl
                                label="Data Density"
                                settingKey="dataDensity"
                                value={settings.dataDensity}
                                options={['Standard', 'Compact']}
                                onChange={updateSetting}
                            />
                            <SelectControl
                                label="Number Format"
                                settingKey="numberFormat"
                                value={settings.numberFormat}
                                options={['Default', 'Abbreviate K/M']}
                                onChange={updateSetting}
                            />
                        </SettingsGroup>
                    }
                    col2={
                        <SettingsGroup title="Trading Defaults">
                            <NumberControl
                                label="Default Position Size"
                                settingKey="defaultPositionSize"
                                value={settings.defaultPositionSize}
                                step={100}
                                unit="$"
                                onChange={updateSetting}
                            />
                            <NumberControl
                                label="Default Stop Loss"
                                settingKey="defaultStopLossPct"
                                value={settings.defaultStopLossPct}
                                step={0.5}
                                unit="%"
                                onChange={updateSetting}
                            />
                            <NumberControl
                                label="Default Take Profit"
                                settingKey="defaultTakeProfitPct"
                                value={settings.defaultTakeProfitPct}
                                step={1.0}
                                unit="%"
                                onChange={updateSetting}
                            />
                            <NumberControl
                                label="Max Open Positions"
                                settingKey="maxOpenPositions"
                                value={settings.maxOpenPositions}
                                onChange={updateSetting}
                            />
                            <NumberControl
                                label="Max Slippage"
                                settingKey="maxSlippagePct"
                                value={settings.maxSlippagePct}
                                step={0.1}
                                unit="%"
                                onChange={updateSetting}
                            />
                        </SettingsGroup>
                    }
                    col3={
                        <SettingsGroup title="System & Data">
                            <SelectControl
                                label="Data Source"
                                settingKey="dataSource"
                                value={settings.dataSource}
                                options={['Mock Data', 'Live API']}
                                onChange={updateSetting}
                            />
                            <SelectControl
                                label="Signal Refresh"
                                settingKey="signalRefreshInterval"
                                value={settings.signalRefreshInterval}
                                options={['1s', '3s', '5s', '10s']}
                                onChange={updateSetting}
                            />
                            <ToggleControl
                                label="Alert Sounds"
                                checked={settings.alertSound}
                                onChange={(val) => updateSetting('alertSound', val)}
                            />
                            <ToggleControl
                                label="Keyboard Shortcuts"
                                checked={settings.enableKeyboardShortcuts}
                                onChange={(val) => updateSetting('enableKeyboardShortcuts', val)}
                            />

                            <div className="pt-4 border-t border-border mt-4 flex flex-col gap-3">
                                <button className="w-full bg-bg-surface border border-border text-text-primary font-semibold py-2 rounded text-sm hover:border-gold transition-colors cursor-pointer">
                                    Export Settings JSON
                                </button>
                                <button
                                    onClick={resetSettings}
                                    className="w-full bg-transparent border border-negative/50 text-negative font-semibold py-2 rounded text-sm hover:bg-negative/10 transition-colors cursor-pointer"
                                >
                                    Restore Defaults
                                </button>
                            </div>
                        </SettingsGroup>
                    }
                />
            </div>
        </div>
    );
}
