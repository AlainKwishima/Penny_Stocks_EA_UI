'use client';

import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { WatchlistItem } from '@/lib/psaa/hooks/useWatchlist';
import type { TickerData } from '@/components/psaa/ui/TickerRow';
import { PORTFOLIO_SUMMARY, MOCK_POSITIONS } from '@/lib/psaa/portfolio-data';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type ServiceStatus = 'OK' | 'DELAYED' | 'DOWN';
export type ModelStatus = 'READY' | 'LOADING' | 'ERROR';
export type RiskStatus = 'ACTIVE' | 'HALTED';

export interface SystemStatus {
    isLive: boolean;
    polygonStatus: ServiceStatus;
    kafkaStatus: 'OK' | 'LAG' | 'DOWN';
    modelsStatus: ModelStatus;
    riskEngineStatus: RiskStatus;
    marketTime: string;
    isMarketOpen: boolean;
    signalsPerHour: number;
}

export interface PortfolioData {
    portfolioValue: number;
    invested: number;
    investedPct: number;
    cash: number;
    cashPct: number;
    unrealizedPnl: number;
    unrealizedPnlPct: number;
    todayRealized: number;
    allTimePnl: number;
    drawdown: number;
    dailyLoss: number;
}

export interface AppState {
    systemStatus: SystemStatus;
    isHalted: boolean;
    portfolio: PortfolioData;
    watchlistItems: WatchlistItem[];
    latestSignals: TickerData[];
    livePrices: Record<string, number>;
    lastUpdated: Record<string, Date>;
}

export type AppAction =
    | { type: 'SET_HALTED'; payload: boolean }
    | { type: 'UPDATE_PRICE'; payload: { symbol: string; price: number; timestamp?: Date } }
    | { type: 'UPDATE_SIGNAL'; payload: { symbol: string; data: Partial<TickerData> } }
    | { type: 'UPDATE_SYSTEM_STATUS'; payload: Partial<SystemStatus> }
    | { type: 'SET_PORTFOLIO'; payload: Partial<PortfolioData> }
    | { type: 'SET_WATCHLIST'; payload: WatchlistItem[] }
    | { type: 'SET_SIGNALS'; payload: TickerData[] };

/* ------------------------------------------------------------------ */
/*  Initial State                                                      */
/* ------------------------------------------------------------------ */

// We will seed this manually for UI components to not break before real data flows in
const INITIAL_STATE: AppState = {
    systemStatus: {
        isLive: false,
        polygonStatus: 'OK',
        kafkaStatus: 'OK',
        modelsStatus: 'READY',
        riskEngineStatus: 'ACTIVE',
        marketTime: '10:00 ET',
        isMarketOpen: true,
        signalsPerHour: 142,
    },
    isHalted: false,
    portfolio: {
        ...PORTFOLIO_SUMMARY,
    },
    watchlistItems: [],
    latestSignals: [],
    livePrices: {},
    lastUpdated: {},
};

/* ------------------------------------------------------------------ */
/*  Reducer                                                            */
/* ------------------------------------------------------------------ */

function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'SET_HALTED':
            return {
                ...state,
                isHalted: action.payload,
                systemStatus: {
                    ...state.systemStatus,
                    riskEngineStatus: action.payload ? 'HALTED' : 'ACTIVE',
                },
            };

        case 'UPDATE_PRICE': {
            const { symbol, price, timestamp } = action.payload;
            const newLivePrices = { ...state.livePrices, [symbol]: price };

            // Recalculate portfolio metrics based on open positions and new prices
            let newTotalValue = state.portfolio.cash;
            let newUnrealizedPnl = 0;

            MOCK_POSITIONS.forEach(pos => {
                const currentPrice = newLivePrices[pos.symbol] || pos.current;
                const posValue = currentPrice * pos.shares;
                const posPnl = posValue - (pos.entry * pos.shares);
                newTotalValue += posValue;
                newUnrealizedPnl += posPnl;
            });

            const newUnrealizedPnlPct = state.portfolio.invested > 0
                ? (newUnrealizedPnl / state.portfolio.invested) * 100
                : 0;

            return {
                ...state,
                livePrices: newLivePrices,
                lastUpdated: { ...state.lastUpdated, [symbol]: timestamp || new Date() },
                portfolio: {
                    ...state.portfolio,
                    portfolioValue: newTotalValue,
                    unrealizedPnl: newUnrealizedPnl,
                    unrealizedPnlPct: newUnrealizedPnlPct
                }
            };
        }

        case 'UPDATE_SIGNAL': {
            const { symbol, data } = action.payload;
            return {
                ...state,
                latestSignals: state.latestSignals.map((s) =>
                    s.symbol === symbol ? { ...s, ...data } : s
                ),
            };
        }

        case 'UPDATE_SYSTEM_STATUS':
            return {
                ...state,
                systemStatus: { ...state.systemStatus, ...action.payload },
            };

        case 'SET_PORTFOLIO':
            return {
                ...state,
                portfolio: { ...state.portfolio, ...action.payload },
            };

        case 'SET_WATCHLIST':
            return { ...state, watchlistItems: action.payload };

        case 'SET_SIGNALS':
            return { ...state, latestSignals: action.payload };

        default:
            return state;
    }
}

/* ------------------------------------------------------------------ */
/*  Context & Provider                                                 */
/* ------------------------------------------------------------------ */

const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<React.Dispatch<AppAction> | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

    return (
        <AppStateContext.Provider value={state}>
            <AppDispatchContext.Provider value={dispatch}>
                {children}
            </AppDispatchContext.Provider>
        </AppStateContext.Provider>
    );
}

/* ------------------------------------------------------------------ */
/*  Hooks                                                              */
/* ------------------------------------------------------------------ */

export function useAppState() {
    const context = useContext(AppStateContext);
    if (context === undefined) {
        throw new Error('useAppState must be used within an AppProvider');
    }
    return context;
}

export function useAppDispatch() {
    const context = useContext(AppDispatchContext);
    if (context === undefined) {
        throw new Error('useAppDispatch must be used within an AppProvider');
    }
    return context;
}

export function useIsHalted() {
    const state = useAppState();
    return state.isHalted;
}
