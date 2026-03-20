interface PageHeaderProps {
    title: string;
    subtitle?: string;
    liveIndicator?: boolean;
    actions?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, liveIndicator, actions }: PageHeaderProps) {
    return (
        <div className="h-14 border-b border-border flex items-center px-6 pl-16 md:pl-6 bg-bg-surface">
            <div className="flex items-center gap-3">
                {liveIndicator && (
                    <span className="relative flex h-2 w-2">
                        <span className="animate-pulse-live absolute inline-flex h-full w-full rounded-full bg-positive opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-positive" />
                    </span>
                )}
                <h1 className="font-display text-xl text-text-primary">{title}</h1>
                {subtitle && (
                    <span className="text-sm text-text-muted">{subtitle}</span>
                )}
            </div>
            {actions && <div className="ml-auto flex gap-2">{actions}</div>}
        </div>
    );
}
