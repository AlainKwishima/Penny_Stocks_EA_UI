import TickerDetailClient from '@/components/psaa/screens/TickerDetailClient';

/*
 * Server component — extracts symbol from params and passes to client.
 * Preserves the async params pattern from the template.
 * Existing TradingView widgets are replaced by the full PSAA analysis view.
 */
export default async function StockDetails({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;

  return <TickerDetailClient symbol={symbol.toUpperCase()} />;
}
