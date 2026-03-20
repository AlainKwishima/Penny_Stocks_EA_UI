interface LayoutCProps {
    col1: React.ReactNode;
    col2: React.ReactNode;
    col3: React.ReactNode;
}

export default function LayoutC({ col1, col2, col3 }: LayoutCProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 md:p-6 overflow-y-auto w-full h-full">
            <div className="md:col-span-1">{col1}</div>
            <div className="md:col-span-1">{col2}</div>
            <div className="md:col-span-2 lg:col-span-1">{col3}</div>
        </div>
    );
}
