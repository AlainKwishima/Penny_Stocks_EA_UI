'use client';

/* ====================================================================== */
/*  MODEL PERFORMANCE DATA                                                 */
/* ====================================================================== */

export interface ModelKpi {
    label: string;
    value: string;
    change?: { absolute: number; percent: number };
    color?: string; // override color
}

export const MODEL_KPIS: ModelKpi[] = [
    { label: 'Win Rate (30d)', value: '54.2%', change: { absolute: 2.1, percent: 4.0 }, color: '#00C875' },
    { label: 'Profit Factor', value: '2.21', change: { absolute: 0.1, percent: 4.7 } },
    { label: 'Avg Confidence', value: '71%', color: '#00C875' },
    { label: 'Model AUC (7d avg)', value: '0.64', color: '#00C875' },
];

/* Score Distribution — 10 buckets */
export interface ScoreBucket {
    range: string;
    count: number;
    color: string;
}

export const SCORE_DISTRIBUTION: ScoreBucket[] = [
    { range: '0-10', count: 2, color: '#EF4444' },
    { range: '10-20', count: 5, color: '#EF4444' },
    { range: '20-30', count: 8, color: '#EF4444' },
    { range: '30-40', count: 14, color: '#F59E0B' },
    { range: '40-50', count: 22, color: '#F59E0B' },
    { range: '50-60', count: 35, color: '#FFD700' },
    { range: '60-70', count: 48, color: '#FFD700' },
    { range: '70-80', count: 42, color: '#00C875' },
    { range: '80-90', count: 28, color: '#00C875' },
    { range: '90-100', count: 12, color: '#00C875' },
];

/* AUC Timeline — 90 days of data points */
export interface AucPoint {
    day: number; // 0=90 days ago, 89=today
    date: string;
    auc: number;
}

function generateAucTimeline(): AucPoint[] {
    const points: AucPoint[] = [];
    let auc = 0.61;
    const now = new Date();
    for (let i = 0; i < 90; i++) {
        auc += (Math.random() - 0.48) * 0.02;
        auc = Math.max(0.45, Math.min(0.78, auc));
        const d = new Date(now);
        d.setDate(d.getDate() - (89 - i));
        points.push({ day: i, date: d.toISOString().slice(5, 10), auc: +auc.toFixed(3) });
    }
    // Ensure last point is 0.64 as stated in KPIs
    points[89].auc = 0.64;
    return points;
}

export const AUC_TIMELINE = generateAucTimeline();

/* Feature Drift */
export interface FeatureDrift {
    name: string;
    ks: number;
    status: string;
    recommendation: string;
}

export const FEATURE_DRIFT: FeatureDrift[] = [
    { name: 'Volume 5d Avg', ks: 0.04, status: 'Normal', recommendation: 'No action' },
    { name: 'Price/Float Ratio', ks: 0.07, status: 'Normal', recommendation: 'No action' },
    { name: 'Social Mentions', ks: 0.12, status: 'Watch', recommendation: 'Monitor next 7d' },
    { name: 'Short Interest', ks: 0.06, status: 'Normal', recommendation: 'No action' },
    { name: 'Insider Txn (30d)', ks: 0.09, status: 'Normal', recommendation: 'No action' },
    { name: 'SEC Filing Freq', ks: 0.24, status: 'Elevated', recommendation: 'Investigate source' },
    { name: 'Bid-Ask Spread', ks: 0.03, status: 'Normal', recommendation: 'No action' },
    { name: 'Dark Pool %', ks: 0.35, status: 'High Drift', recommendation: 'Retrain recommended' },
    { name: 'Momentum (RSI)', ks: 0.08, status: 'Normal', recommendation: 'No action' },
    { name: 'Options OI Ratio', ks: 0.15, status: 'Watch', recommendation: 'Monitor next 7d' },
];

/* Model Versions */
export interface ModelVersion {
    version: string;
    trainedOn: string;
    auc: number;
    deployed: string;
    promotedBy: string;
    isCurrent: boolean;
}

export const MODEL_VERSIONS: ModelVersion[] = [
    { version: 'v2.4.1', trainedOn: '2026-02-20', auc: 0.641, deployed: '2026-02-21', promotedBy: 'Auto-deploy', isCurrent: true },
    { version: 'v2.4.0', trainedOn: '2026-02-10', auc: 0.632, deployed: '2026-02-11', promotedBy: 'User', isCurrent: false },
    { version: 'v2.3.5', trainedOn: '2026-01-25', auc: 0.618, deployed: '2026-01-26', promotedBy: 'Auto-deploy', isCurrent: false },
    { version: 'v2.3.0', trainedOn: '2026-01-10', auc: 0.605, deployed: '2026-01-11', promotedBy: 'User', isCurrent: false },
];

/* ====================================================================== */
/*  BACKTESTING DATA                                                       */
/* ====================================================================== */

export interface BacktestConfig {
    dateStart: string;
    dateEnd: string;
    scoreThreshold: number;
    stopLossPct: number;
    takeProfitPct: number;
    positionSizePct: number;
    maxPositions: number;
    slippage: string;
    maxPumpPct: number;
    priceLt5: boolean;
    volumeGt500k: boolean;
    floatLt50m: boolean;
}

export const DEFAULT_BACKTEST_CONFIG: BacktestConfig = {
    dateStart: '2023-01-01',
    dateEnd: '2024-12-31',
    scoreThreshold: 70,
    stopLossPct: 8,
    takeProfitPct: 15,
    positionSizePct: 3,
    maxPositions: 15,
    slippage: '1.5% ★ Rec',
    maxPumpPct: 60,
    priceLt5: true,
    volumeGt500k: true,
    floatLt50m: true,
};

export interface BacktestSummary {
    returnPct: number;
    sharpe: number;
    sortino: number;
    maxDD: number;
    winRate: number;
    profitFactor: number;
    totalTrades: number;
    avgHoldDays: number;
}

export const MOCK_BACKTEST_SUMMARY: BacktestSummary = {
    returnPct: 127.4,
    sharpe: 1.47,
    sortino: 1.92,
    maxDD: -18.2,
    winRate: 54.2,
    profitFactor: 2.21,
    totalTrades: 342,
    avgHoldDays: 3.1,
};

/* Equity curve — 24 months of data points */
export interface EquityPoint {
    month: string;
    value: number;
    drawdown: number;
    rollingMax: number;
}

function generateEquityCurve(): EquityPoint[] {
    const pts: EquityPoint[] = [];
    let val = 10000;
    let max = val;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let y = 0; y < 2; y++) {
        for (let m = 0; m < 12; m++) {
            const change = (Math.random() - 0.35) * 800;
            val = Math.max(val + change, 5000);
            max = Math.max(max, val);
            const dd = ((val - max) / max) * 100;
            pts.push({
                month: `${months[m]} '${23 + y}`,
                value: +val.toFixed(0),
                drawdown: +dd.toFixed(1),
                rollingMax: +max.toFixed(0),
            });
        }
    }
    // Ensure final value matches ~$22,740 for 127.4% return
    pts[pts.length - 1].value = 22740;
    return pts;
}

export const EQUITY_CURVE = generateEquityCurve();

/* Monthly returns for backtest */
export const BACKTEST_MONTHLY_RETURNS = [
    {
        year: 2023,
        months: [8.2, -3.1, 12.4, 5.7, -6.2, 14.1, -2.3, 9.8, 4.5, -4.1, 11.2, 7.3] as (number | null)[],
        total: 57.5,
    },
    {
        year: 2024,
        months: [6.1, -1.8, 9.3, 3.2, -5.4, 11.7, -3.8, 7.6, 5.9, -2.7, 8.4, 4.1] as (number | null)[],
        total: 42.6,
    },
];

/* ====================================================================== */
/*  SEC FILINGS DATA                                                       */
/* ====================================================================== */

export interface SecFiling {
    id: number;
    time: string;
    ticker: string;
    companyName: string;
    form: string;
    catalyst: number;
    isDilution: boolean;
    isGoingConcern: boolean;
    isNew: boolean; // filed < 2h ago
    summary: string;
    keywords: string[];
}

export const MOCK_FILINGS: SecFiling[] = [
    {
        id: 1, time: '09:42 AM', ticker: 'XTIA', companyName: 'XTI Aerospace',
        form: '8-K', catalyst: 0.92, isDilution: false, isGoingConcern: false, isNew: true,
        summary: 'Announced partnership with major defense contractor for drone logistics platform. $12M contract value over 3 years.',
        keywords: ['partnership', 'contract', 'defense', 'revenue'],
    },
    {
        id: 2, time: '09:38 AM', ticker: 'MULN', companyName: 'Mullen Automotive',
        form: 'S-3', catalyst: 0.15, isDilution: true, isGoingConcern: false, isNew: true,
        summary: 'Filed shelf registration for up to $150M in mixed securities. Previous ATM offering depleted.',
        keywords: ['shelf registration', 'dilution', 'ATM', 'mixed securities'],
    },
    {
        id: 3, time: '09:31 AM', ticker: 'FFIE', companyName: 'Faraday Future',
        form: '10-K', catalyst: 0.08, isDilution: false, isGoingConcern: true, isNew: true,
        summary: 'Annual report includes going concern qualification. Auditors flag insufficient cash runway (<6 months).',
        keywords: ['going concern', 'cash runway', 'auditor qualification'],
    },
    {
        id: 4, time: '09:15 AM', ticker: 'SNDL', companyName: 'Sundial Growers',
        form: '8-K', catalyst: 0.74, isDilution: false, isGoingConcern: false, isNew: true,
        summary: 'Reported quarterly revenue of $228M, beating analyst estimates by 12%. Cannabis retail segment up 34% YoY.',
        keywords: ['revenue beat', 'quarterly earnings', 'growth'],
    },
    {
        id: 5, time: '08:45 AM', ticker: 'BIOR', companyName: 'Biora Therapeutics',
        form: '8-K', catalyst: 0.85, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'FDA grants Breakthrough Therapy designation for oral biologic delivery platform. Phase 2 trial results exceed primary endpoints.',
        keywords: ['FDA', 'breakthrough therapy', 'Phase 2', 'clinical trial'],
    },
    {
        id: 6, time: '08:30 AM', ticker: 'TBLT', companyName: 'ToughBuilt Ind.',
        form: 'S-1', catalyst: 0.10, isDilution: true, isGoingConcern: false, isNew: false,
        summary: 'IPO registration for subsidiary spinoff. Offering 5M shares at estimated $3-5 range.',
        keywords: ['IPO', 'spinoff', 'offering', 'dilution'],
    },
    {
        id: 7, time: '08:12 AM', ticker: 'KOSS', companyName: 'Koss Corp',
        form: '8-K', catalyst: 0.62, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Announced exclusive licensing agreement with major audio streaming platform. Expected $5M annual recurring revenue.',
        keywords: ['licensing', 'streaming', 'recurring revenue'],
    },
    {
        id: 8, time: '07:55 AM', ticker: 'PHUN', companyName: 'Phunware',
        form: '8-K', catalyst: 0.45, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Management change: new CTO appointed from Google. Previous CTO departed for personal reasons.',
        keywords: ['management change', 'CTO', 'leadership'],
    },
    {
        id: 9, time: '07:30 AM', ticker: 'NKLA', companyName: 'Nikola Corp',
        form: '10-Q', catalyst: 0.22, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Quarterly filing shows continued losses. Cash burn rate of $45M/quarter. 18 months of runway remaining.',
        keywords: ['quarterly loss', 'cash burn', 'runway'],
    },
    {
        id: 10, time: '07:15 AM', ticker: 'CLOV', companyName: 'Clover Health',
        form: 'S-3', catalyst: 0.12, isDilution: true, isGoingConcern: false, isNew: false,
        summary: 'Filed mixed shelf registration statement for $200M. Primarily for debt refinancing and general corporate purposes.',
        keywords: ['shelf registration', 'dilution', 'debt refinancing'],
    },
    {
        id: 11, time: 'Yesterday', ticker: 'DWAC', companyName: 'Dig. World Acq.',
        form: '8-K', catalyst: 0.88, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Completed merger with Truth Social. Combined entity begins trading under new ticker. User base exceeds 5M MAU.',
        keywords: ['merger', 'completion', 'user growth'],
    },
    {
        id: 12, time: 'Yesterday', ticker: 'GSAT', companyName: 'Globalstar',
        form: '8-K', catalyst: 0.55, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Expanded satellite partnership agreement. Additional 17 satellites to be launched in Q3 2026.',
        keywords: ['satellite', 'partnership', 'expansion'],
    },
    {
        id: 13, time: 'Yesterday', ticker: 'XTIA', companyName: 'XTI Aerospace',
        form: '4', catalyst: 0.30, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Insider purchase: CEO acquired 50,000 shares at $0.09 in open market transaction.',
        keywords: ['insider purchase', 'CEO', 'open market'],
    },
    {
        id: 14, time: '2 days ago', ticker: 'MULN', companyName: 'Mullen Automotive',
        form: '8-K', catalyst: 0.35, isDilution: false, isGoingConcern: false, isNew: false,
        summary: 'Board approved 1:25 reverse stock split effective March 15. Aimed at maintaining Nasdaq listing compliance.',
        keywords: ['reverse split', 'compliance', 'Nasdaq'],
    },
    {
        id: 15, time: '3 days ago', ticker: 'FFIE', companyName: 'Faraday Future',
        form: 'S-3', catalyst: 0.05, isDilution: true, isGoingConcern: false, isNew: false,
        summary: 'Filed shelf registration for up to $300M in common stock. Third dilutive filing in 6 months.',
        keywords: ['shelf registration', 'dilution', 'common stock'],
    },
];
