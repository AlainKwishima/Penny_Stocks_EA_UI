'use client';

import { useEffect, useRef } from 'react';
import { useAppState, useAppDispatch } from '@/lib/psaa/store/appStore';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';

const useLive = process.env.NEXT_PUBLIC_USE_LIVE_DATA === 'true';

export function useMarketData() {
    const { watchlistItems } = useAppState();
    const dispatch = useAppDispatch();
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);

    // Initialize mock prices for all known tickers on mount (MOCK_TICKERS)
    useEffect(() => {
        MOCK_TICKERS.forEach((t) => {
            dispatch({ type: 'UPDATE_PRICE', payload: { symbol: t.symbol, price: t.price } });
        });
    }, [dispatch]);

    useEffect(() => {
        if (useLive) {
            const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY || '';

            const connectWs = () => {
                if (!apiKey) {
                    console.error("Missing NEXT_PUBLIC_FINNHUB_API_KEY");
                    return;
                }

                const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`);
                wsRef.current = ws;

                ws.onopen = () => {
                    dispatch({ type: 'UPDATE_SYSTEM_STATUS', payload: { polygonStatus: 'OK' } });

                    // Subscribe to some base symbols
                    const baseSymbols = ['AAPL', 'MSFT', 'TSLA', 'NVDA', 'AMZN'];
                    const watchlistSymbols = watchlistItems.map(item => item.symbol);
                    const allSymbols = Array.from(new Set([...baseSymbols, ...watchlistSymbols]));

                    allSymbols.forEach(symbol => {
                        ws.send(JSON.stringify({ type: 'subscribe', symbol }));
                    });
                };

                ws.onmessage = (event) => {
                    try {
                        const data = JSON.parse(event.data);
                        if (data.type === 'trade' && data.data && data.data.length > 0) {
                            const trade = data.data[0]; // Take latest trade from batch
                            dispatch({
                                type: 'UPDATE_PRICE',
                                payload: { symbol: trade.s, price: trade.p, timestamp: new Date(trade.t) }
                            });
                        }
                    } catch (e) {
                        console.error('Error parsing WS message', e);
                    }
                };

                ws.onclose = () => {
                    dispatch({ type: 'UPDATE_SYSTEM_STATUS', payload: { polygonStatus: 'DOWN' } });
                    reconnectTimeout.current = setTimeout(connectWs, 5000);
                };

                ws.onerror = () => {
                    dispatch({ type: 'UPDATE_SYSTEM_STATUS', payload: { polygonStatus: 'DOWN' } });
                };
            };

            connectWs();

            return () => {
                if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
                if (wsRef.current) wsRef.current.close();
            };
        } else {
            // MOCK MODE: Simulate price noise every 5 seconds
            const interval = setInterval(() => {
                dispatch({ type: 'UPDATE_SYSTEM_STATUS', payload: { polygonStatus: 'OK' } });

                MOCK_TICKERS.forEach((t) => {
                    // add random noise between -0.5% and +0.5%
                    const changePct = (Math.random() - 0.5) * 0.01;
                    const newPrice = Number((t.price * (1 + changePct)).toFixed(2));
                    dispatch({
                        type: 'UPDATE_PRICE',
                        payload: { symbol: t.symbol, price: newPrice }
                    });
                });
            }, 5000);

            return () => clearInterval(interval);
        }
    }, [dispatch, watchlistItems]);

    return { isLive: useLive };
}
