'use client';

import { useState, useEffect, useCallback } from 'react';
import LayoutA from '@/components/psaa/layouts/LayoutA';
import PageHeader from '@/components/psaa/shell/PageHeader';
import { useHalt } from '@/components/psaa/shell/HaltContext';
import { useToast } from '@/components/psaa/ui/ToastProvider';
import { ConfirmModal } from '@/components/psaa/ui';
import { PSAA_COLORS } from '@/lib/psaa/tokens';
import {
    HARD_RULES,
    SOFT_RULES,
    MOCK_HALT_HISTORY,
    type RiskRule,
    type HaltEvent,
} from '@/lib/psaa/risk-alert-data';

/* ====================================================================== */
/*  RiskStatusBanner                                                       */
/* ====================================================================== */
function RiskStatusBanner({
    isHalted,
    onHalt,
    onResume,
}: {
    isHalted: boolean;
    onHalt: () => void;
    onResume: () => void;
}) {
    if (isHalted) {
        return (
            <div className="bg-negative/10 border border-negative rounded-lg px-6 py-3 flex items-center mb-6">
                <span className="text-negative font-semibold flex-1">
                    ⏸ TRADING HALTED — Manual halt active.
                </span>
                <button
                    onClick={onResume}
                    className="bg-transparent border border-positive/50 text-positive px-4 py-1.5 rounded text-sm font-medium cursor-pointer hover:bg-positive/10 transition-colors"
                >
                    ▶ Resume Trading
                </button>
            </div>
        );
    }

    return (
        <div className="bg-positive/10 border border-positive/30 rounded-lg px-6 py-3 flex items-center mb-6">
            <span className="text-positive font-semibold flex-1">
                ● All risk rules within limits. Trading permitted.
            </span>
            <button
                onClick={onHalt}
                className="bg-transparent border border-negative/50 text-negative px-4 py-1.5 rounded text-sm font-medium cursor-pointer hover:bg-negative/10 transition-colors"
            >
                ⏸ Manual HALT
            </button>
        </div>
    );
}

// Local modals removed in favor of reusable ConfirmModal

/* ====================================================================== */
/*  RiskRulesTable                                                         */
/* ====================================================================== */
function StatusCell({ status }: { status: string }) {
    if (status === 'OK') return <span className="text-positive font-semibold">✓ OK</span>;
    if (status === 'BREACH') return <span className="text-negative font-semibold">⚠ BREACH</span>;
    return <span className="text-negative font-semibold">⏸ HALTED</span>;
}

function RulesSection({ title, rules }: { title: string; rules: RiskRule[] }) {
    return (
        <div className="mb-6">
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-3">{title}</h3>
            <div className="border border-border rounded-lg overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-4 bg-bg-elevated text-[11px] uppercase tracking-wider text-text-muted font-semibold px-4 py-2">
                    <span>Rule</span>
                    <span>Threshold</span>
                    <span>Current</span>
                    <span>Status</span>
                </div>
                {/* Rows */}
                {rules.map((rule) => (
                    <div
                        key={rule.name}
                        className={`grid grid-cols-4 px-4 py-3 border-t border-border text-sm ${rule.status !== 'OK' ? 'bg-negative/5' : ''
                            }`}
                    >
                        <span className="text-text-primary">{rule.name}</span>
                        <span className="tabular text-text-secondary">{rule.threshold}</span>
                        <span className="tabular text-text-primary">{rule.current}</span>
                        <StatusCell status={rule.status} />
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  HaltHistoryTable                                                       */
/* ====================================================================== */
function HaltHistoryTable({ events }: { events: HaltEvent[] }) {
    return (
        <div>
            <h3 className="text-gold text-sm uppercase font-semibold tracking-wider mb-3">Halt History</h3>
            <div className="border border-border rounded-lg overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-5 bg-bg-elevated text-[11px] uppercase tracking-wider text-text-muted font-semibold px-4 py-2">
                    <span>Date/Time</span>
                    <span>Reason</span>
                    <span>Duration</span>
                    <span>Triggered By</span>
                    <span>Note</span>
                </div>
                {events.length === 0 ? (
                    <div className="px-4 py-8 text-center text-text-muted text-sm">
                        No halt events recorded
                    </div>
                ) : (
                    events.map((ev) => (
                        <div key={ev.id} className="grid grid-cols-5 px-4 py-3 border-t border-border text-sm">
                            <span className="tabular text-text-secondary">{ev.dateTime}</span>
                            <span className={`font-medium ${ev.reason.includes('Manual') ? 'text-warning' : ev.reason.includes('Loss') ? 'text-negative' : 'text-text-muted'}`}>
                                {ev.reason}
                            </span>
                            <span className="tabular text-text-primary">{ev.duration}</span>
                            <span className={`${ev.triggeredBy === 'System' ? 'text-negative' : 'text-text-secondary'}`}>
                                {ev.triggeredBy}
                            </span>
                            <span className="text-text-muted">{ev.note}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

/* ====================================================================== */
/*  Page                                                                   */
/* ====================================================================== */
export default function RiskPage() {
    const { isHalted, setHalted } = useHalt();
    const { toast } = useToast();
    const [showHaltModal, setShowHaltModal] = useState(false);
    const [showResumeModal, setShowResumeModal] = useState(false);

    const handleConfirmHalt = useCallback(() => {
        setHalted(true);
        setShowHaltModal(false);
        toast({
            type: 'SYSTEM_HALT',
            title: '⏸ Trading Halted',
            message: 'All new position entries are blocked. Existing positions are not affected.',
        });
    }, [setHalted, toast]);

    const handleConfirmResume = useCallback(() => {
        setHalted(false);
        setShowResumeModal(false);
        toast({
            type: 'INFO',
            title: '▶ Trading Resumed',
            message: 'New position entries are now permitted.',
        });
    }, [setHalted, toast]);

    return (
        <LayoutA>
            <PageHeader title="RISK CONSOLE" subtitle="Risk management & trading controls" />

            <div className="mt-6">
                <RiskStatusBanner
                    isHalted={isHalted}
                    onHalt={() => setShowHaltModal(true)}
                    onResume={() => setShowResumeModal(true)}
                />

                <RulesSection title="HARD RULES" rules={HARD_RULES} />
                <RulesSection title="SOFT RULES" rules={SOFT_RULES} />
                <HaltHistoryTable events={MOCK_HALT_HISTORY} />
            </div>

            <ConfirmModal
                isOpen={showHaltModal}
                onClose={() => setShowHaltModal(false)}
                onConfirm={handleConfirmHalt}
                title="Manual Trading Halt"
                description={
                    <p>
                        This will block <strong>ALL</strong> new position entries. Existing positions are <strong>NOT</strong> affected.
                    </p>
                }
                variant="destructive"
                confirmLabel="Confirm HALT"
                countdown={5}
                icon="⏸"
            />
            <ConfirmModal
                isOpen={showResumeModal}
                onClose={() => setShowResumeModal(false)}
                onConfirm={handleConfirmResume}
                title="Resume Trading"
                description="Resume trading and allow new position entries? Risk engine checks will be re-enabled."
                variant="positive"
                confirmLabel="Resume"
                icon="▶"
            />
        </LayoutA>
    );
}
