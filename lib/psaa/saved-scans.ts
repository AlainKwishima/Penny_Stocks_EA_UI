export interface SavedScan {
    name: string;
    filters: Partial<ScannerFilters>;
}

export interface ScannerFilters {
    priceMin: number;
    priceMax: number;
    minVolume: number;
    volumeRatioMin: number;
    minScore: number;
    signalLevels: string[];
    maxPump: number;
    has8kIn: string;
    minCatalyst: number;
    excludeDilution: string;
    excludeGoingConcern: boolean;
    aboveMA20: boolean;
    rsiMin: number;
    rsiMax: number;
}

export const DEFAULT_SCANNER_FILTERS: ScannerFilters = {
    priceMin: 0,
    priceMax: 999,
    minVolume: 0,
    volumeRatioMin: 1,
    minScore: 0,
    signalLevels: ['STRONG_BUY', 'BUY', 'WATCHLIST'],
    maxPump: 100,
    has8kIn: 'any',
    minCatalyst: 0,
    excludeDilution: 'none',
    excludeGoingConcern: true,
    aboveMA20: false,
    rsiMin: 20,
    rsiMax: 80,
};

export const SAVED_SCANS: SavedScan[] = [
    {
        name: 'Morning Movers',
        filters: { volumeRatioMin: 5, minScore: 55, maxPump: 50 },
    },
    {
        name: 'Clean Setups',
        filters: { minScore: 70, excludeDilution: '90d' },
    },
    {
        name: 'Catalyst Plays',
        filters: { has8kIn: '24h', minCatalyst: 0.6 },
    },
    {
        name: 'Vol Explosion',
        filters: { volumeRatioMin: 10, priceMax: 3 },
    },
    {
        name: 'Squeeze Setup',
        filters: { minScore: 55, priceMax: 5 },
    },
];
