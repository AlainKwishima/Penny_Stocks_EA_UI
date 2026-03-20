import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({
        polygon: 'OK',
        kafka: 'OK',
        redis: 'OK',
        timescaledb: 'OK',
        modelServer: 'READY',
        secWatcher: 'OK'
    });
}
