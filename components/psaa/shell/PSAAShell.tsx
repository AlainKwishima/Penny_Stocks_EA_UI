'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { HaltProvider } from './HaltContext';
import SystemStatusBar from './SystemStatusBar';
import SideNav from './SideNav';
import ToastProvider from '../ui/ToastProvider';
import { useMarketData } from '@/lib/psaa/hooks/useMarketData';

const STORAGE_KEY = 'psaa-nav';

export default function PSAAShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [expanded, setExpanded] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);

    // Initialize global market data stream
    useMarketData();

    /* ---- Restore from localStorage on mount ---- */
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored !== null) {
            setExpanded(stored === 'true');
        }
    }, []);

    /* ---- Persist to localStorage ---- */
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, String(expanded));
    }, [expanded]);

    /* ---- Keyboard shortcut: Ctrl/Cmd + B ---- */
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
            e.preventDefault();
            setExpanded((prev) => !prev);
        }
    }, []);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    return (
        <ToastProvider>
            <HaltProvider>
                {/* Fixed status bar — 32px */}
                <SystemStatusBar />

                {/* Mobile overlay backdrop */}
                {mobileOpen && (
                    <div
                        className="fixed inset-0 top-8 z-40 bg-black/60 backdrop-blur-sm md:hidden"
                        onClick={() => setMobileOpen(false)}
                    />
                )}

                {/* Mobile Hamburger Button */}
                <button
                    className="md:hidden fixed top-[42px] left-4 z-40 p-1.5 bg-bg-surface border border-border rounded text-text-muted hover:text-text-primary hover:bg-bg-elevated cursor-pointer transition-colors"
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open Navigation"
                >
                    <Menu size={20} />
                </button>

                {/* Fixed sidebar */}
                <SideNav
                    expanded={expanded}
                    mobileOpen={mobileOpen}
                    setMobileOpen={setMobileOpen}
                    onToggle={() => setExpanded((prev) => !prev)}
                    currentPath={pathname}
                />

                {/* Main content area */}
                <main
                    className={`transition-all duration-std h-[calc(100vh-32px)] mt-8 overflow-y-auto bg-bg-app ml-0 ${expanded ? 'md:ml-60' : 'md:ml-18'
                        }`}
                >
                    {children}
                </main>
            </HaltProvider>
        </ToastProvider>
    );
}
