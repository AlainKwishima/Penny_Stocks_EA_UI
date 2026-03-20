interface LayoutBProps {
    left: React.ReactNode;
    right: React.ReactNode;
    rightWidth?: string;
}

export default function LayoutB({ left, right, rightWidth = '320px' }: LayoutBProps) {
    return (
        <div className="flex flex-col md:flex-row h-auto md:h-full gap-0">
            <div className="flex-1 w-full p-4 md:p-6 md:overflow-y-auto">{left}</div>
            <div
                className="border-t md:border-t-0 md:border-l border-border w-full shrink-0 md:overflow-y-auto p-4 md:w-[var(--right-width)]"
                style={{ '--right-width': rightWidth } as React.CSSProperties}
            >
                {right}
            </div>
        </div>
    );
}
