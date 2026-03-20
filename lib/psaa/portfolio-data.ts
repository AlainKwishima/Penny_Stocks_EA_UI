'use client';

import type { SignalLevel } from '@/lib/psaa/tokens';

/* ====================================================================== */
/*  TYPES                                                                  */
/* ====================================================================== */

export interface OpenPosition {
    symbol: string;
    companyName: string;
    entry: number;
    current: number;
    shares: number;
    value: number;
    unrealizedPnl: number;
    unrealizedPnlPct: number;
    pctPortfolio: number;
    stopLoss: number;
    target1: number;
    signalLevel: SignalLevel;
    compositeScore: number;
    holdTime: string;
    holdMinutes: number;
    pumpProbability: number;
    /* warning states */
    nearStop: boolean;
    targetHit: boolean;
    pumpElevated: boolean;
    aged: boolean;
}

export type ExitReason = 'STOP_LOSS' | 'TARGET' | 'MANUAL';

export interface TradeRecord {
    id: number;
    date: string;
    symbol: string;
    companyName: string;
    signalLevel: SignalLevel;
    entry: number;
    exit: number;
    returnPct: number;
    holdDays: number;
    exitReason: ExitReason;
}

export interface MonthlyReturn {
    year: number;
    months: (number | null)[]; // 12 entries, null = no data
    total: number;
}

/* ====================================================================== */
/*  PORTFOLIO SUMMARY                                                      */
/* ====================================================================== */
export const PORTFOLIO_SUMMARY = {
    portfolioValue: 48320,
    invested: 12400,
    investedPct: 25.7,
    cash: 35920,
    cashPct: 74.3,
    unrealizedPnl: 1240,
    unrealizedPnlPct: 10.0,
    todayRealized: 0,
    allTimePnl: 8320,
    drawdown: 2.3,
    dailyLoss: 0.0,
    isHalted: false,
};

/* ====================================================================== */
/*  7 MOCK OPEN POSITIONS                                                  */
/* ====================================================================== */
export const MOCK_POSITIONS: OpenPosition[] = [
    {
        symbol: 'XTIA', companyName: 'XTI Aerospace',
        entry: 0.09, current: 0.12, shares: 15000,
        value: 1800, unrealizedPnl: 450, unrealizedPnlPct: 33.3, pctPortfolio: 3.73,
        stopLoss: 0.07, target1: 0.16,
        signalLevel: 'STRONG_BUY', compositeScore: 91,
        holdTime: '2h 14m', holdMinutes: 134, pumpProbability: 0.72,
        nearStop: false, targetHit: false, pumpElevated: true, aged: false,
    },
    {
        symbol: 'MULN', companyName: 'Mullen Automotive',
        entry: 0.06, current: 0.08, shares: 25000,
        value: 2000, unrealizedPnl: 500, unrealizedPnlPct: 33.3, pctPortfolio: 4.14,
        stopLoss: 0.05, target1: 0.08,
        signalLevel: 'STRONG_BUY', compositeScore: 87,
        holdTime: '45m', holdMinutes: 45, pumpProbability: 0.65,
        nearStop: false, targetHit: true, pumpElevated: true, aged: false,
    },
    {
        symbol: 'SNDL', companyName: 'Sundial Growers',
        entry: 1.72, current: 1.85, shares: 800,
        value: 1480, unrealizedPnl: 104, unrealizedPnlPct: 7.56, pctPortfolio: 3.06,
        stopLoss: 1.60, target1: 2.10,
        signalLevel: 'BUY', compositeScore: 78,
        holdTime: '1d 3h', holdMinutes: 1620, pumpProbability: 0.18,
        nearStop: false, targetHit: false, pumpElevated: false, aged: false,
    },
    {
        symbol: 'BIOR', companyName: 'Biora Therapeutics',
        entry: 0.48, current: 0.45, shares: 5000,
        value: 2250, unrealizedPnl: -150, unrealizedPnlPct: -6.25, pctPortfolio: 4.66,
        stopLoss: 0.44, target1: 0.60,
        signalLevel: 'BUY', compositeScore: 76,
        holdTime: '3h 22m', holdMinutes: 202, pumpProbability: 0.30,
        nearStop: true, targetHit: false, pumpElevated: false, aged: false,
    },
    {
        symbol: 'TBLT', companyName: 'ToughBuilt Ind.',
        entry: 0.52, current: 0.58, shares: 3000,
        value: 1740, unrealizedPnl: 180, unrealizedPnlPct: 11.54, pctPortfolio: 3.60,
        stopLoss: 0.45, target1: 0.72,
        signalLevel: 'BUY', compositeScore: 74,
        holdTime: '4h 10m', holdMinutes: 250, pumpProbability: 0.22,
        nearStop: false, targetHit: false, pumpElevated: false, aged: false,
    },
    {
        symbol: 'KOSS', companyName: 'Koss Corp',
        entry: 3.10, current: 3.50, shares: 400,
        value: 1400, unrealizedPnl: 160, unrealizedPnlPct: 12.90, pctPortfolio: 2.90,
        stopLoss: 2.80, target1: 4.20,
        signalLevel: 'WATCHLIST', compositeScore: 65,
        holdTime: '6d 2h', holdMinutes: 8760, pumpProbability: 0.55,
        nearStop: false, targetHit: false, pumpElevated: false, aged: true,
    },
    {
        symbol: 'FFIE', companyName: 'Faraday Future',
        entry: 0.13, current: 0.15, shares: 12000,
        value: 1800, unrealizedPnl: 240, unrealizedPnlPct: 15.38, pctPortfolio: 3.73,
        stopLoss: 0.11, target1: 0.20,
        signalLevel: 'BUY', compositeScore: 82,
        holdTime: '1h 48m', holdMinutes: 108, pumpProbability: 0.45,
        nearStop: false, targetHit: false, pumpElevated: false, aged: false,
    },
];

/* ====================================================================== */
/*  40 MOCK TRADE RECORDS                                                  */
/* ====================================================================== */
const SYM_POOL: { s: string; n: string; sl: SignalLevel }[] = [
    { s: 'XTIA', n: 'XTI Aerospace', sl: 'STRONG_BUY' },
    { s: 'MULN', n: 'Mullen Automotive', sl: 'BUY' },
    { s: 'FFIE', n: 'Faraday Future', sl: 'BUY' },
    { s: 'SNDL', n: 'Sundial Growers', sl: 'WATCHLIST' },
    { s: 'BIOR', n: 'Biora Therapeutics', sl: 'BUY' },
    { s: 'CLOV', n: 'Clover Health', sl: 'WATCHLIST' },
    { s: 'GSAT', n: 'Globalstar', sl: 'WATCHLIST' },
    { s: 'NKLA', n: 'Nikola Corp', sl: 'CAUTION' },
    { s: 'PHUN', n: 'Phunware', sl: 'STRONG_BUY' },
    { s: 'TBLT', n: 'ToughBuilt Ind.', sl: 'BUY' },
    { s: 'KOSS', n: 'Koss Corp', sl: 'BUY' },
    { s: 'DWAC', n: 'Dig. World Acq.', sl: 'STRONG_BUY' },
];

function makeTrade(id: number, daysAgo: number): TradeRecord {
    const sym = SYM_POOL[id % SYM_POOL.length];
    const isWin = id % 5 !== 0 && id % 7 !== 0; // ~54% win rate
    const exitReason: ExitReason = !isWin ? 'STOP_LOSS' : id % 3 === 0 ? 'TARGET' : 'MANUAL';
    const entry = +(0.1 + Math.random() * 4).toFixed(2);
    const returnPct = isWin
        ? +(3 + Math.random() * 25).toFixed(1)
        : -(2 + Math.random() * 15).toFixed(1) as unknown as number;
    const exit = +(entry * (1 + returnPct / 100)).toFixed(2);
    const holdDays = Math.max(1, Math.floor(Math.random() * 8));
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return {
        id,
        date: d.toISOString().slice(0, 10),
        symbol: sym.s,
        companyName: sym.n,
        signalLevel: sym.sl,
        entry,
        exit,
        returnPct: +returnPct,
        holdDays,
        exitReason,
    };
}

export const MOCK_TRADES: TradeRecord[] = Array.from({ length: 40 }, (_, i) =>
    makeTrade(i + 1, i * 2 + 1)
);

/* ====================================================================== */
/*  MONTHLY RETURNS                                                        */
/* ====================================================================== */
export const MONTHLY_RETURNS: MonthlyReturn[] = [
    {
        year: 2025,
        months: [4.2, -1.3, 6.8, 2.1, -3.5, 8.4, -0.7, 5.2, 3.1, -2.8, 7.5, 1.9],
        total: 30.9,
    },
    {
        year: 2026,
        months: [3.5, -2.1, null, null, null, null, null, null, null, null, null, null],
        total: 1.4,
    },
];

/* ====================================================================== */
/*  KPI STATS                                                              */
/* ====================================================================== */
export const TRADE_KPIS = {
    winRate: 54.2,
    profitFactor: 2.21,
    totalTrades: 42,
    totalPnl: 8320,
};
