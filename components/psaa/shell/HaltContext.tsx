'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

interface HaltContextValue {
    isHalted: boolean;
    setHalted: (v: boolean) => void;
}

const HaltContext = createContext<HaltContextValue>({ isHalted: false, setHalted: () => { } });

export function useHalt() {
    return useContext(HaltContext);
}

export function HaltProvider({ children }: { children: ReactNode }) {
    const [isHalted, setHalted] = useState(false);
    return (
        <HaltContext.Provider value={{ isHalted, setHalted }}>
            {children}
        </HaltContext.Provider>
    );
}
