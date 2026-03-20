'use client';

import Skeleton from './Skeleton';

interface TableSkeletonProps {
    rows?: number;
    columns?: number;
}

export default function TableSkeleton({ rows = 12, columns = 6 }: TableSkeletonProps) {
    return (
        <div className="w-full h-full animate-pulse-slow">
            <div className="flex items-center gap-4 h-9 border-b border-border px-6 bg-bg-elevated/50">
                {Array.from({ length: columns }).map((_, i) => (
                    <Skeleton key={i} width={`${15 + Math.random() * 10}%`} height="10px" />
                ))}
            </div>
            <div className="space-y-0">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 h-14 border-b border-border px-6 bg-transparent">
                        <Skeleton width="10%" height="20px" variant="rect" />
                        <Skeleton width="20%" height="16px" variant="rect" />
                        <Skeleton width="15%" height="16px" variant="rect" />
                        <Skeleton width="15%" height="16px" variant="rect" />
                        <Skeleton width="15%" height="16px" variant="rect" />
                        <Skeleton width="10%" height="16px" variant="rect" className="ml-auto" />
                    </div>
                ))}
            </div>
        </div>
    );
}
