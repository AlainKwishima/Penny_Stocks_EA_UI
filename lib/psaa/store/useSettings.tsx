'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';

export interface AppSettings {
    // Display Preferences
    theme: 'Dark' | 'Light' | 'System';
    colorBlindMode: 'None' | 'Deuteranopia' | 'Protanopia';
    reduceMotion: boolean;
    dataDensity: 'Standard' | 'Compact';
    numberFormat: 'Default' | 'Abbreviate K/M';

    // Trading Defaults
    defaultPositionSize: number;
    defaultStopLossPct: number;
    defaultTakeProfitPct: number;
    maxOpenPositions: number;
    maxSlippagePct: number;

    // System & Data
    dataSource: 'Live API' | 'Mock Data';
    signalRefreshInterval: '1s' | '3s' | '5s' | '10s';
    alertSound: boolean;
    enableKeyboardShortcuts: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
    theme: 'Dark',
    colorBlindMode: 'None',
    reduceMotion: false,
    dataDensity: 'Standard',
    numberFormat: 'Abbreviate K/M',

    defaultPositionSize: 1000,
    defaultStopLossPct: 5.0,
    defaultTakeProfitPct: 15.0,
    maxOpenPositions: 10,
    maxSlippagePct: 1.0,

    dataSource: 'Mock Data',
    signalRefreshInterval: '3s',
    alertSound: true,
    enableKeyboardShortcuts: true,
};

interface SettingsContextVal {
    settings: AppSettings;
    updateSetting: <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => void;
    resetSettings: () => void;
    isLoaded: boolean;
}

const SettingsContext = createContext<SettingsContextVal | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem('psaa-settings');
            if (stored) {
                const parsed = JSON.parse(stored);
                setSettings({ ...DEFAULT_SETTINGS, ...parsed });
            }
        } catch (e) {
            console.warn('Failed to load settings', e);
        }
        setIsLoaded(true);
    }, []);

    // Save and apply effects on change
    useEffect(() => {
        if (!isLoaded) return;
        localStorage.setItem('psaa-settings', JSON.stringify(settings));

        // Apply global classes for A11y overrides based on Settings
        const root = document.documentElement;

        // Color-blind
        root.classList.remove('cb-deuteranopia', 'cb-protanopia');
        if (settings.colorBlindMode === 'Deuteranopia') root.classList.add('cb-deuteranopia');
        // If we implemented protanopia
        if (settings.colorBlindMode === 'Protanopia') root.classList.add('cb-protanopia');

        // Reduce motion
        if (settings.reduceMotion) {
            root.classList.add('reduce-motion');
        } else {
            root.classList.remove('reduce-motion');
        }

    }, [settings, isLoaded]);

    const updateSetting = <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => {
        setSettings(prev => ({ ...prev, [key]: val }));
    };

    const resetSettings = () => {
        setSettings(DEFAULT_SETTINGS);
    };

    const value = useMemo(() => ({ settings, updateSetting, resetSettings, isLoaded }), [settings, isLoaded]);

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const ctx = useContext(SettingsContext);
    if (!ctx) {
        throw new Error('useSettings must be used within SettingsProvider');
    }
    return ctx;
}
