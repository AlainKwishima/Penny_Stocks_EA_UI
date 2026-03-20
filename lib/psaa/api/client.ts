export const fetchSignals = async (filters: Record<string, string | number>) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => params.append(k, String(v)));
    const res = await fetch('/api/psaa/signals?' + params.toString());
    if (!res.ok) throw new Error('Failed to fetch signals');
    return res.json();
};

export const fetchHealth = async () => {
    const res = await fetch('/api/psaa/health');
    if (!res.ok) throw new Error('Failed to fetch health');
    return res.json();
};
