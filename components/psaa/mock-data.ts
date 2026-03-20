import type { TickerData } from '@/components/psaa/ui/TickerRow';

function spark(base: number, trend: 'up' | 'down' | 'flat' | 'spike'): number[] {
    const pts: number[] = [];
    let v = base;
    for (let i = 0; i < 20; i++) {
        const noise = (Math.random() - 0.5) * base * 0.05;
        if (trend === 'up') v += base * 0.008 + noise;
        else if (trend === 'down') v -= base * 0.008 + noise;
        else if (trend === 'spike' && i > 14) v += base * 0.04 + noise;
        else v += noise;
        pts.push(Math.max(v, base * 0.1));
    }
    return pts;
}

export const MOCK_TICKERS: TickerData[] = [
    { symbol: 'XTIA', companyName: 'XTI Aerospace', price: 0.12, prevPrice: 0.11, changePercent: 8.33, volume: 18_500_000, volumeRatio: 7.2, sentiment: 0.45, pumpProbability: 0.72, compositeScore: 91, signalLevel: 'STRONG_BUY', signalAge: '4m', sparklineData: spark(0.12, 'spike'), isOnWatchlist: true },
    { symbol: 'MULN', companyName: 'Mullen Automotive', price: 0.08, prevPrice: 0.07, changePercent: 12.50, volume: 14_200_000, volumeRatio: 5.8, sentiment: 0.38, pumpProbability: 0.65, compositeScore: 87, signalLevel: 'STRONG_BUY', signalAge: '8m', sparklineData: spark(0.08, 'up') },
    { symbol: 'FFIE', companyName: 'Faraday Future', price: 0.15, prevPrice: 0.14, changePercent: 6.67, volume: 12_800_000, volumeRatio: 4.5, sentiment: 0.32, pumpProbability: 0.45, compositeScore: 82, signalLevel: 'BUY', signalAge: '12m', sparklineData: spark(0.15, 'up'), isOnWatchlist: true },
    { symbol: 'SNDL', companyName: 'Sundial Growers', price: 1.85, prevPrice: 1.78, changePercent: 3.93, volume: 8_500_000, volumeRatio: 3.2, sentiment: 0.28, pumpProbability: 0.18, compositeScore: 78, signalLevel: 'BUY', signalAge: '22m', sparklineData: spark(1.85, 'up') },
    { symbol: 'BIOR', companyName: 'Biora Therapeutics', price: 0.45, prevPrice: 0.42, changePercent: 7.14, volume: 6_200_000, volumeRatio: 4.1, sentiment: 0.35, pumpProbability: 0.30, compositeScore: 76, signalLevel: 'BUY', signalAge: '15m', sparklineData: spark(0.45, 'up') },
    { symbol: 'CLOV', companyName: 'Clover Health', price: 2.35, prevPrice: 2.30, changePercent: 2.17, volume: 5_800_000, volumeRatio: 2.8, sentiment: 0.22, pumpProbability: 0.12, compositeScore: 72, signalLevel: 'WATCHLIST', signalAge: '35m', sparklineData: spark(2.35, 'up') },
    { symbol: 'GSAT', companyName: 'Globalstar', price: 1.42, prevPrice: 1.38, changePercent: 2.90, volume: 7_100_000, volumeRatio: 2.5, sentiment: 0.18, pumpProbability: 0.10, compositeScore: 70, signalLevel: 'WATCHLIST', signalAge: '40m', sparklineData: spark(1.42, 'flat') },
    { symbol: 'WKHS', companyName: 'Workhorse Group', price: 0.65, prevPrice: 0.63, changePercent: 3.17, volume: 4_500_000, volumeRatio: 2.2, sentiment: 0.15, pumpProbability: 0.15, compositeScore: 68, signalLevel: 'WATCHLIST', signalAge: '1h', sparklineData: spark(0.65, 'flat'), isOnWatchlist: true },
    { symbol: 'NKLA', companyName: 'Nikola Corp', price: 0.32, prevPrice: 0.33, changePercent: -3.03, volume: 9_200_000, volumeRatio: 3.6, sentiment: -0.12, pumpProbability: 0.22, compositeScore: 55, signalLevel: 'NEUTRAL', signalAge: '2h', sparklineData: spark(0.32, 'down') },
    { symbol: 'IDEX', companyName: 'Ideanomics', price: 0.05, prevPrice: 0.05, changePercent: 0.00, volume: 3_800_000, volumeRatio: 1.5, sentiment: 0.02, pumpProbability: 0.08, compositeScore: 50, signalLevel: 'NEUTRAL', signalAge: '3h', sparklineData: spark(0.05, 'flat') },
    { symbol: 'ZOM', companyName: 'Zomedica Corp', price: 0.18, prevPrice: 0.18, changePercent: 0.56, volume: 2_100_000, volumeRatio: 1.2, sentiment: 0.05, pumpProbability: 0.06, compositeScore: 48, signalLevel: 'NEUTRAL', signalAge: '4h', sparklineData: spark(0.18, 'flat') },
    { symbol: 'CTRM', companyName: 'Castor Maritime', price: 0.22, prevPrice: 0.23, changePercent: -4.35, volume: 1_800_000, volumeRatio: 1.0, sentiment: -0.08, pumpProbability: 0.05, compositeScore: 45, signalLevel: 'NEUTRAL', signalAge: '5h', sparklineData: spark(0.22, 'flat') },
    { symbol: 'WISH', companyName: 'ContextLogic', price: 3.80, prevPrice: 4.10, changePercent: -7.32, volume: 6_700_000, volumeRatio: 2.8, sentiment: -0.35, pumpProbability: 0.15, compositeScore: 35, signalLevel: 'CAUTION', signalAge: '45m', sparklineData: spark(3.80, 'down') },
    { symbol: 'BBIG', companyName: 'Vinco Ventures', price: 0.38, prevPrice: 0.42, changePercent: -9.52, volume: 5_400_000, volumeRatio: 3.1, sentiment: -0.40, pumpProbability: 0.28, compositeScore: 30, signalLevel: 'CAUTION', signalAge: '1h', sparklineData: spark(0.38, 'down') },
    { symbol: 'PROG', companyName: 'Progenity', price: 0.28, prevPrice: 0.31, changePercent: -9.68, volume: 4_200_000, volumeRatio: 2.4, sentiment: -0.32, pumpProbability: 0.20, compositeScore: 28, signalLevel: 'CAUTION', signalAge: '2h', sparklineData: spark(0.28, 'down') },
    { symbol: 'GNUS', companyName: 'Genius Brands', price: 0.55, prevPrice: 0.62, changePercent: -11.29, volume: 8_900_000, volumeRatio: 4.2, sentiment: -0.50, pumpProbability: 0.35, compositeScore: 22, signalLevel: 'AVOID', signalAge: '30m', sparklineData: spark(0.55, 'down') },
    { symbol: 'HITI', companyName: 'High Tide', price: 1.95, prevPrice: 2.15, changePercent: -9.30, volume: 3_500_000, volumeRatio: 2.0, sentiment: -0.42, pumpProbability: 0.12, compositeScore: 20, signalLevel: 'AVOID', signalAge: '1h', sparklineData: spark(1.95, 'down') },
    { symbol: 'MMAT', companyName: 'Meta Materials', price: 0.72, prevPrice: 0.80, changePercent: -10.00, volume: 4_100_000, volumeRatio: 2.6, sentiment: -0.45, pumpProbability: 0.18, compositeScore: 18, signalLevel: 'AVOID', signalAge: '2h', sparklineData: spark(0.72, 'down') },
    { symbol: 'PHUN', companyName: 'Phunware', price: 0.95, prevPrice: 0.78, changePercent: 21.79, volume: 19_000_000, volumeRatio: 12.5, sentiment: 0.55, pumpProbability: 0.82, compositeScore: 40, signalLevel: 'PUMP', signalAge: '2m', sparklineData: spark(0.95, 'spike') },
    { symbol: 'DWAC', companyName: 'Dig. World Acq.', price: 2.50, prevPrice: 2.10, changePercent: 19.05, volume: 15_500_000, volumeRatio: 9.8, sentiment: 0.60, pumpProbability: 0.78, compositeScore: 38, signalLevel: 'PUMP', signalAge: '5m', sparklineData: spark(2.50, 'spike') },
    { symbol: 'RDBX', companyName: 'Redbox Entmt.', price: 0.42, prevPrice: 0.35, changePercent: 20.00, volume: 11_200_000, volumeRatio: 8.3, sentiment: 0.48, pumpProbability: 0.75, compositeScore: 36, signalLevel: 'PUMP', signalAge: '8m', sparklineData: spark(0.42, 'spike') },
    { symbol: 'CEI', companyName: 'Camber Energy', price: 0.09, prevPrice: 0.08, changePercent: 12.50, volume: 16_800_000, volumeRatio: 6.5, sentiment: 0.40, pumpProbability: 0.68, compositeScore: 34, signalLevel: 'PUMP', signalAge: '12m', sparklineData: spark(0.09, 'spike') },
    { symbol: 'NSAV', companyName: 'Net Savings Link', price: 0.02, changePercent: 0.00, volume: 500_000, volumeRatio: 0.8, sentiment: -0.15, pumpProbability: 0.02, compositeScore: 42, signalLevel: 'NEUTRAL', signalAge: '6h', sparklineData: spark(0.02, 'flat') },
    { symbol: 'ATER', companyName: 'Aterian Inc', price: 1.10, prevPrice: 1.12, changePercent: -1.79, volume: 2_800_000, volumeRatio: 1.8, sentiment: 0.08, pumpProbability: 0.10, compositeScore: 58, signalLevel: 'NEUTRAL', signalAge: '3h', sparklineData: spark(1.10, 'flat') },
    { symbol: 'ABML', companyName: 'Amer. Battery', price: 0.35, prevPrice: 0.34, changePercent: 2.94, volume: 1_500_000, volumeRatio: 1.4, sentiment: 0.12, pumpProbability: 0.07, compositeScore: 62, signalLevel: 'WATCHLIST', signalAge: '2h', sparklineData: spark(0.35, 'flat') },
    { symbol: 'TBLT', companyName: 'ToughBuilt Ind.', price: 0.58, prevPrice: 0.55, changePercent: 5.45, volume: 3_200_000, volumeRatio: 2.9, sentiment: 0.25, pumpProbability: 0.22, compositeScore: 74, signalLevel: 'BUY', signalAge: '18m', sparklineData: spark(0.58, 'up') },
    { symbol: 'AEHR', companyName: 'Aehr Test Sys.', price: 4.20, prevPrice: 4.05, changePercent: 3.70, volume: 2_400_000, volumeRatio: 1.9, sentiment: 0.20, pumpProbability: 0.05, compositeScore: 71, signalLevel: 'WATCHLIST', signalAge: '50m', sparklineData: spark(4.20, 'up') },
    { symbol: 'CFVI', companyName: 'CF Acq. VIII', price: 1.30, changePercent: 0.00, volume: 800_000, volumeRatio: 0.5, compositeScore: 0, signalLevel: 'HALTED', signalAge: '—', sparklineData: spark(1.30, 'flat') },
    { symbol: 'APRN', companyName: 'Blue Apron', price: 0.88, prevPrice: 0.92, changePercent: -4.35, volume: 3_900_000, volumeRatio: 2.3, sentiment: -0.25, pumpProbability: 0.16, compositeScore: 32, signalLevel: 'CAUTION', signalAge: '1h', sparklineData: spark(0.88, 'down') },
    { symbol: 'KOSS', companyName: 'Koss Corp', price: 3.50, prevPrice: 3.20, changePercent: 9.38, volume: 5_100_000, volumeRatio: 4.8, sentiment: 0.42, pumpProbability: 0.55, compositeScore: 65, signalLevel: 'WATCHLIST', signalAge: '25m', sparklineData: spark(3.50, 'up'), isOnWatchlist: true },
];
