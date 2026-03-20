import { NextResponse } from 'next/server';
import { MOCK_TICKERS } from '@/components/psaa/mock-data';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const minScore = parseInt(searchParams.get('minScore') || '0', 10);
    const maxPump = parseFloat(searchParams.get('maxPump') || '1.0');
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    let results = [...MOCK_TICKERS];

    if (minScore > 0) {
        results = results.filter(t => t.compositeScore >= minScore);
    }
    if (maxPump < 1.0) {
        results = results.filter(t => (t.pumpProbability ?? 0) <= maxPump);
    }

    // Shuffle slightly for realism, or just take top
    results = results.sort(() => 0.5 - Math.random()).slice(0, limit);

    // Return the mock payload mimicking the backend
    return NextResponse.json(results);
}
