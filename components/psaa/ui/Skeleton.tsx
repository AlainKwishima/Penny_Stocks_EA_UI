import { PSAA_COLORS } from '@/lib/psaa/tokens';

interface SkeletonProps {
    width?: string;
    height?: string;
    variant?: 'text' | 'rect' | 'circle';
    className?: string;
}

export default function Skeleton({
    width,
    height,
    variant = 'text',
    className = '',
}: SkeletonProps) {
    const baseClass = 'animate-shimmer';
    const variantClass =
        variant === 'circle'
            ? 'rounded-full'
            : variant === 'rect'
                ? 'rounded-lg'
                : 'rounded h-4 w-full';

    return (
        <div
            className={`${baseClass} ${variantClass} ${className}`}
            style={{
                width: width ?? (variant === 'text' ? '100%' : undefined),
                height: height ?? (variant === 'text' ? '16px' : undefined),
                background: `linear-gradient(90deg, ${PSAA_COLORS.bgElevated} 25%, ${PSAA_COLORS.border} 50%, ${PSAA_COLORS.bgElevated} 75%)`,
                backgroundSize: '200% 100%',
            }}
        />
    );
}
