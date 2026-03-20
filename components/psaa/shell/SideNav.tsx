'use client';

import Link from 'next/link';

/* ------------------------------------------------------------------ */
/*  Navigation structure                                               */
/* ------------------------------------------------------------------ */
interface NavItem {
    label: string;
    href: string;
    icon: string;
}

interface NavGroup {
    key: string;
    items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
    {
        key: 'data',
        items: [
            { label: 'Dashboard', href: '/', icon: '▣' },
            { label: 'Signals', href: '/signals', icon: '⚡' },
            { label: 'Scanner', href: '/scanner', icon: '🔍' },
            { label: 'Watchlist', href: '/watchlist', icon: '⭐' },
        ],
    },
    {
        key: 'trading',
        items: [
            { label: 'Portfolio', href: '/portfolio', icon: '💼' },
            { label: 'Live', href: '/live-trading', icon: '🔴' },
            { label: 'Paper', href: '/paper-trading', icon: '📝' },
            { label: 'History', href: '/history', icon: '📋' },
        ],
    },
    {
        key: 'analytics',
        items: [
            { label: 'Models', href: '/models', icon: '🧠' },
            { label: 'Backtesting', href: '/backtesting', icon: '📊' },
            { label: 'SEC Filings', href: '/sec-filings', icon: '📄' },
            { label: 'Sentiment', href: '/sentiment', icon: '💬' },
        ],
    },
    {
        key: 'system',
        items: [
            { label: 'Risk', href: '/risk', icon: '🛡️' },
            { label: 'Pipeline', href: '/pipeline', icon: '🔧' },
            { label: 'Alerts', href: '/alerts', icon: '🔔' },
            { label: 'Settings', href: '/settings', icon: '⚙' },
        ],
    },
];

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface SideNavProps {
    expanded: boolean;
    onToggle: () => void;
    currentPath: string;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function SideNav({ expanded, onToggle, currentPath, mobileOpen, setMobileOpen }: SideNavProps) {
    const itemState = (href: string) => {
        const isActive =
            href === '/' ? currentPath === '/' : currentPath.startsWith(href);

        if (isActive) {
            return 'border-l-4 border-gold bg-signal-watchlist-bg text-gold font-semibold';
        }
        return 'border-l-2 border-transparent text-text-muted hover:border-gold/50 hover:bg-bg-elevated hover:text-text-primary';
    };

    return (
        <nav
            className={`fixed top-8 left-0 z-50 h-[calc(100vh-32px)] bg-bg-surface border-r border-border flex flex-col transition-all duration-std ease-in-out w-60 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
                } md:translate-x-0 ${expanded ? 'md:w-60' : 'md:w-18'}`}
        >
            {/* Scrollable nav items */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden py-2">
                {NAV_GROUPS.map((group, gi) => (
                    <div key={group.key}>
                        {gi > 0 && <div className="border-t border-border mx-2 my-1" />}
                        {group.items.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                title={expanded ? undefined : item.label}
                                className={`flex items-center gap-3 h-11 px-4 text-sm transition-colors duration-fast ${itemState(item.href)}`}
                            >
                                <span className="text-base shrink-0 w-5 text-center">{item.icon}</span>
                                <span className="truncate md:hidden">{item.label}</span>
                                <span className={`truncate hidden md:block ${expanded ? '' : 'md:hidden'}`}>{item.label}</span>
                            </Link>
                        ))}
                    </div>
                ))}
            </div>

            {/* Bottom controls */}
            <div className="border-t border-border">
                {/* Live indicator */}
                <div className={`flex items-center gap-2 px-4 py-2 text-xs text-text-muted ${expanded ? '' : 'md:hidden'}`}>
                    <span className="relative flex h-2 w-2">
                        <span className="animate-pulse-live absolute inline-flex h-full w-full rounded-full bg-positive opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-positive" />
                    </span>
                    <span className="text-positive font-semibold">LIVE</span>
                </div>

                {/* Collapse / Expand toggle */}
                <button
                    onClick={onToggle}
                    title={expanded ? 'Collapse nav' : 'Expand nav'}
                    className="w-full flex items-center justify-center h-10 text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors duration-fast cursor-pointer text-sm"
                >
                    {expanded ? '«' : '»'}
                </button>
            </div>
        </nav>
    );
}
