'use client';

import { OpenPosition } from '@/lib/psaa/portfolio-data';

/* ====================================================================== */
/*  LIVE & PAPER TRADING DATA                                              */
/* ====================================================================== */

export const LIVE_POSITIONS: OpenPosition[] = [
    { symbol: 'PLTR', companyName: 'Palantir', entry: 24.50, current: 28.10, shares: 100, value: 2810, unrealizedPnl: 360, unrealizedPnlPct: 14.6, pctPortfolio: 5.2, stopLoss: 22.00, target1: 30.00, signalLevel: 'STRONG_BUY', compositeScore: 88, holdTime: '14d', holdMinutes: 20160, pumpProbability: 0.2, nearStop: false, targetHit: false, pumpElevated: false, aged: false },
    { symbol: 'TSLA', companyName: 'Tesla', entry: 185.20, current: 192.40, shares: 20, value: 3848, unrealizedPnl: 144, unrealizedPnlPct: 3.8, pctPortfolio: 7.1, stopLoss: 175.00, target1: 210.00, signalLevel: 'BUY', compositeScore: 76, holdTime: '3d', holdMinutes: 4320, pumpProbability: 0.1, nearStop: false, targetHit: false, pumpElevated: false, aged: false },
];

export const PAPER_POSITIONS: OpenPosition[] = [
    { symbol: 'NVDA', companyName: 'NVIDIA', entry: 720.50, current: 785.10, shares: 10, value: 7851, unrealizedPnl: 646, unrealizedPnlPct: 8.9, pctPortfolio: 12.5, stopLoss: 680.00, target1: 850.00, signalLevel: 'STRONG_BUY', compositeScore: 92, holdTime: '8d', holdMinutes: 11520, pumpProbability: 0.3, nearStop: false, targetHit: true, pumpElevated: false, aged: false },
    { symbol: 'AMD', companyName: 'AMD', entry: 165.30, current: 158.20, shares: 30, value: 4746, unrealizedPnl: -213, unrealizedPnlPct: -4.2, pctPortfolio: 7.5, stopLoss: 150.00, target1: 190.00, signalLevel: 'WATCHLIST', compositeScore: 68, holdTime: '12d', holdMinutes: 17280, pumpProbability: 0.15, nearStop: false, targetHit: false, pumpElevated: false, aged: false },
    { symbol: 'RIOT', companyName: 'Riot Platforms', entry: 14.20, current: 12.80, shares: 200, value: 2560, unrealizedPnl: -280, unrealizedPnlPct: -9.8, pctPortfolio: 4.1, stopLoss: 12.50, target1: 18.00, signalLevel: 'STRONG_BUY', compositeScore: 81, holdTime: '2d', holdMinutes: 2880, pumpProbability: 0.4, nearStop: true, targetHit: false, pumpElevated: false, aged: false },
];

/* ====================================================================== */
/*  PIPELINE STATUS DATA                                                   */
/* ====================================================================== */

export type ServiceStatus = 'OK' | 'WARNING' | 'ERROR' | 'LOADING';

export interface PipelineService {
    id: string;
    name: string;
    status: ServiceStatus;
    latencyMs: number;
    lastUpdate: string;
    details?: string;
}

export const PIPELINE_SERVICES: PipelineService[] = [
    { id: 'polygon', name: 'Polygon.io WebSockets', status: 'OK', latencyMs: 42, lastUpdate: '1s ago' },
    { id: 'kafka', name: 'Kafka Event Cluster', status: 'OK', latencyMs: 15, lastUpdate: '0s ago' },
    { id: 'redis', name: 'Redis Feature Cache', status: 'OK', latencyMs: 8, lastUpdate: '0s ago' },
    { id: 'timescale', name: 'TimescaleDB (Aggr)', status: 'OK', latencyMs: 125, lastUpdate: '5s ago' },
    { id: 'model', name: 'Model Server (gRPC)', status: 'OK', latencyMs: 85, lastUpdate: '2s ago' },
    { id: 'sec', name: 'SEC EDGAR Watcher', status: 'ERROR', latencyMs: 0, lastUpdate: '14m ago', details: 'Connection timeout — retrying backoff' },
];

export interface KafkaTopic {
    name: string;
    group: string;
    lag: number; // in seconds
}

export const KAFKA_TOPICS: KafkaTopic[] = [
    { name: 'market.trades.live', group: 'aggr-engine', lag: 1 },
    { name: 'market.quotes.live', group: 'feature-store', lag: 2 },
    { name: 'signals.scored.v2', group: 'alert-router', lag: 0 },
    { name: 'social.reddit.raw', group: 'nlp-processor', lag: 12 },
    { name: 'social.twitter.raw', group: 'nlp-processor', lag: 3 },
    { name: 'sec.filings.parsed', group: 'model-inference', lag: 0 },
];

/* ====================================================================== */
/*  SENTIMENT ANALYSIS DATA                                                */
/* ====================================================================== */

export interface SentimentKpi {
    label: string;
    value: string;
    subtitle?: string;
    color?: string;
}

export const SENTIMENT_KPIS: SentimentKpi[] = [
    { label: 'Avg Sentiment Score', value: '+0.42', subtitle: 'Scale -1 to +1', color: '#00C875' },
    { label: 'Bullish/Bearish Ratio', value: '2.8x', subtitle: 'Last 24 hours', color: '#00C875' },
    { label: 'Active Tickers', value: '124', subtitle: 'With social activity' },
];

/* SVG Chart Data */
export interface SentimentTimelinePoint {
    hour: number;
    bullish: number;
    bearish: number;
}

function generateSentimentTimeline(): SentimentTimelinePoint[] {
    const pts: SentimentTimelinePoint[] = [];
    let bull = 500, bear = 200;
    for (let i = 0; i < 24; i++) {
        bull = Math.max(100, bull + (Math.random() - 0.4) * 200);
        bear = Math.max(50, bear + (Math.random() - 0.4) * 100);
        pts.push({ hour: i, bullish: Math.round(bull), bearish: Math.round(bear) });
    }
    return pts;
}

export const SENTIMENT_TIMELINE = generateSentimentTimeline();

export interface RedditVelocityPoint {
    hour: number;
    mentions: number;
    isSpike: boolean;
}

function generateRedditVelocity(): RedditVelocityPoint[] {
    const pts: RedditVelocityPoint[] = [];
    let base = 300;
    for (let i = 0; i < 24; i++) {
        base = Math.max(100, base + (Math.random() - 0.5) * 100);
        const mentions = i === 18 || i === 7 ? base * 4 : base; // Inject spikes
        pts.push({ hour: i, mentions: Math.round(mentions), isSpike: mentions > base * 3.5 });
    }
    return pts;
}

export const REDDIT_VELOCITY = generateRedditVelocity();

/* Top Mentioned Tickers */
export interface SentimentTicker {
    ticker: string;
    mentions1h: number;
    mentions24h: number;
    velocity: number;
    avgSentiment: number;
}

export const TOP_SENTIMENT_TICKERS: SentimentTicker[] = [
    { ticker: 'SMCI', mentions1h: 450, mentions24h: 3200, velocity: 3.37, avgSentiment: 0.82 },
    { ticker: 'NVDA', mentions1h: 320, mentions24h: 4100, velocity: 1.87, avgSentiment: 0.65 },
    { ticker: 'GME', mentions1h: 850, mentions24h: 1200, velocity: 17.0, avgSentiment: -0.15 },
    { ticker: 'PLTR', mentions1h: 210, mentions24h: 2800, velocity: 1.80, avgSentiment: 0.55 },
    { ticker: 'SOUN', mentions1h: 180, mentions24h: 950, velocity: 4.54, avgSentiment: 0.72 },
    { ticker: 'TSLA', mentions1h: 150, mentions24h: 1800, velocity: 2.00, avgSentiment: -0.42 },
    { ticker: 'BBAI', mentions1h: 120, mentions24h: 600, velocity: 4.80, avgSentiment: 0.35 },
    { ticker: 'MARA', mentions1h: 90, mentions24h: 1100, velocity: 1.96, avgSentiment: 0.12 },
    { ticker: 'RIOT', mentions1h: 85, mentions24h: 1050, velocity: 1.94, avgSentiment: 0.08 },
    { ticker: 'MSTR', mentions1h: 70, mentions24h: 800, velocity: 2.10, avgSentiment: 0.45 },
];
