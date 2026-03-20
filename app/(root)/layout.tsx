import PSAAShell from "@/components/psaa/shell/PSAAShell";
import { auth } from "@/lib/better-auth/auth";
import { headers } from "next/headers";
import { AppProvider } from "@/lib/psaa/store/appStore";
import { SettingsProvider } from "@/lib/psaa/store/useSettings";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    let user = null;

    if (auth && auth.api) {
        try {
            const session = await auth.api.getSession({ headers: await headers() });
            if (session?.user) {
                user = {
                    id: session.user.id,
                    name: session.user.name,
                    email: session.user.email,
                };
            }
        } catch (err) {
            console.error('Auth check failed:', err);
        }
    }

    // Mock user for UI development if no real session exists
    if (!user) {
        user = {
            id: 'mock-id',
            name: 'Demo User',
            email: 'demo@example.com',
        };
    }

    return (
        <div className="psaa-app h-full">
            <SettingsProvider>
                <AppProvider>
                    <PSAAShell>
                        {children}
                    </PSAAShell>
                </AppProvider>
            </SettingsProvider>
        </div>
    )
}
export default Layout
