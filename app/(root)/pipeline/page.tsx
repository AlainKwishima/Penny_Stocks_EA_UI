'use client';

import { useState, useEffect, useCallback } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { PIPELINE_SERVICES, KAFKA_TOPICS, type PipelineService } from '@/lib/psaa/live-paper-pipeline-sentiment-data';
import { useToast } from '@/components/psaa/ui/ToastProvider';
import { fetchHealth } from '@/lib/psaa/api/client';

/* ====================================================================== */
/*  ServiceCard                                                            */
/* ====================================================================== */
function ServiceCard({
    service,
    onRecover,
}: {
    service: PipelineService;
    onRecover?: (id: string) => void;
}) {
    const isError = service.status === 'ERROR';
    const isWarning = service.status === 'WARNING';
    const isOk = service.status === 'OK';
    const isLoading = service.status === 'LOADING';

    let borderColor = 'border-border';
    if (isError) borderColor = 'border-negative';
    else if (isWarning) borderColor = 'border-warning';
    else if (isLoading) borderColor = 'border-gold';

    let dotColor = 'bg-text-muted';
    if (isOk) dotColor = 'bg-positive';
    if (isWarning) dotColor = 'bg-warning';
    if (isError) dotColor = 'bg-negative';
    if (isLoading) dotColor = 'bg-gold animate-pulse';

    let chipClass = 'bg-bg-elevated text-text-muted';
    if (isOk) chipClass = 'bg-positive/10 text-positive';
    if (isWarning) chipClass = 'bg-warning/10 text-warning';
    if (isError) chipClass = 'bg-negative/10 text-negative font-bold animate-pulse';
    if (isLoading) chipClass = 'bg-gold/10 text-gold';

    return (
        <div className={`bg-bg-surface border rounded-lg p-5 flex flex-col transition-colors ${borderColor}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${dotColor}`} />
                    <h3 className="text-base font-semibold text-text-primary">{service.name}</h3>
                </div>
                <div className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest ${chipClass}`}>
                    {service.status}
                </div>
            </div>

            {/* Body */}
            <div className="flex-1">
                <div className="flex justify-between text-sm text-text-muted mb-2">
                    <span>Latency: <span className="text-text-primarytabular font-medium">{service.latencyMs}ms</span></span>
                    <span>Updated: {service.lastUpdate}</span>
                </div>

                {isError && service.details && (
                    <div className="mt-3 text-negative text-sm bg-negative/5 border border-negative/20 p-2 rounded">
                        ⚠ {service.details}
                    </div>
                )}
            </div>

            {/* Footer / Actions */}
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className={`text-xs ${isError ? 'text-negative' : 'text-text-muted'}`}>
                    {isError ? 'Service degraded — check logs' : 'Operational'}
                </span>
                {isError && onRecover && (
                    <button
                        onClick={() => onRecover(service.id)}
                        className="text-xs bg-bg-elevated hover:bg-gold/20 hover:text-gold text-text-primary px-3 py-1 rounded transition-colors border border-border"
                    >
                        Simulate Recovery
                    </button>
                )}
                {isLoading && (
                    <span className="text-xs text-gold flex items-center gap-2">
                        <span className="animate-spin inline-block w-3 h-3 border border-gold border-t-transparent rounded-full" />
                        Recovering...
                    </span>
                )}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Kafka Lag Panel                                                        */
/* ====================================================================== */
function KafkaLagPanel() {
    return (
        <div className="mt-8">
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-4 border-b border-border pb-2">
                Kafka Consumer Lag
            </h3>
            <div className="overflow-hidden border border-border rounded-lg">
                <table className="w-full text-sm text-left">
                    <thead className="bg-bg-elevated text-[11px] uppercase tracking-wider text-text-muted">
                        <tr>
                            <th className="px-4 py-3 font-semibold w-1/3">Topic</th>
                            <th className="px-4 py-3 font-semibold w-1/3">Consumer Group</th>
                            <th className="px-4 py-3 font-semibold w-32">Lag (seconds)</th>
                            <th className="px-4 py-3 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {KAFKA_TOPICS.map((topic) => {
                            const isHigh = topic.lag > 30;
                            const isMed = topic.lag > 5;
                            const isOk = !isHigh && !isMed;

                            let colorClass = 'text-positive';
                            if (isHigh) colorClass = 'text-negative';
                            else if (isMed) colorClass = 'text-warning';

                            return (
                                <tr key={topic.name} className="hover:bg-bg-elevated/30 transition-colors">
                                    <td className="px-4 py-3 text-text-primary font-medium">{topic.name}</td>
                                    <td className="px-4 py-3 text-text-secondary">{topic.group}</td>
                                    <td className={`px-4 py-3 tabular font-bold ${colorClass}`}>{topic.lag}s</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest ${isHigh ? 'bg-negative/20 text-negative' : isMed ? 'bg-warning/20 text-warning' : 'bg-positive/20 text-positive'}`}>
                                            {isHigh ? 'CRITICAL' : isMed ? 'WARNING' : 'HEALTHY'}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function PipelinePage() {
    const [services, setServices] = useState(PIPELINE_SERVICES);
    const [lastChecked, setLastChecked] = useState(new Date().toLocaleTimeString());
    const { toast } = useToast();

    const fetchStatus = useCallback(async () => {
        try {
            const health = await fetchHealth();
            setServices(prev => prev.map(s => {
                if (s.id === 'polygon') return { ...s, status: health.polygon };
                if (s.id === 'kafka') return { ...s, status: health.kafka };
                if (s.id === 'redis') return { ...s, status: health.redis };
                if (s.id === 'timescale') return { ...s, status: health.timescaledb };
                if (s.id === 'model') return { ...s, status: health.modelServer };
                if (s.id === 'sec') return { ...s, status: health.secWatcher };
                return s;
            }));
            setLastChecked(new Date().toLocaleTimeString());
        } catch (e) {
            console.error('Failed to fetch health metrics', e);
        }
    }, []);

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 30000);
        return () => clearInterval(interval);
    }, [fetchStatus]);

    const handleRefresh = () => {
        fetchStatus();
        toast({ type: 'INFO', title: 'Status Refreshed', message: 'Pipeline metrics updated.' });
    };

    const handleRecover = (id: string) => {
        // 1. Set to LOADING
        setServices((prev) =>
            prev.map((s) => (s.id === id ? { ...s, status: 'LOADING', details: 'Restarting container...' } : s))
        );

        // 2. Set to OK after 1.5s
        setTimeout(() => {
            setServices((prev) =>
                prev.map((s) =>
                    s.id === id ? { ...s, status: 'OK', latencyMs: 45, lastUpdate: '0s ago', details: undefined } : s
                )
            );
            toast({ type: 'INFO', title: 'Service Recovered', message: `Service ${id} is back online.` });
        }, 1500);
    };

    const errorCount = services.filter((s) => s.status === 'ERROR').length;
    const warningCount = services.filter((s) => s.status === 'WARNING').length;

    return (
        <LayoutA>
            <PageHeader
                title="DATA PIPELINE STATUS"
                subtitle={`Last checked: ${lastChecked}`}
                actions={
                    <button
                        onClick={handleRefresh}
                        className="px-4 py-2 bg-bg-elevated border border-border hover:border-gold text-text-primary rounded text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
                    >
                        <span className="text-gold">⟳</span> Refresh
                    </button>
                }
            />

            {errorCount > 0 && (
                <div className="bg-negative/10 border border-negative/30 rounded-lg px-6 py-3 mt-4 mb-6 flex items-center gap-3">
                    <span className="text-negative font-bold text-lg animate-pulse">⚠</span>
                    <span className="text-negative font-medium text-sm">
                        {errorCount} service(s) currently down. Data streams may be interrupted or delayed.
                    </span>
                </div>
            )}

            {/* Service Grid 3x2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">
                {services.map((svc) => (
                    <ServiceCard key={svc.id} service={svc} onRecover={handleRecover} />
                ))}
            </div>

            <KafkaLagPanel />
        </LayoutA>
    );
}
