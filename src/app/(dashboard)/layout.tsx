import Sidebar from '@/components/Sidebar';
import CommandCenter from '@/components/CommandCenter';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <CommandCenter />
            <div className="layout-container">
                <Sidebar />
                <main style={{
                    marginLeft: 'var(--sidebar-width)',
                    flex: 1,
                    minHeight: '100vh',
                    padding: '2rem',
                    position: 'relative'
                }}>
                    {children}
                </main>
            </div>
        </>
    );
}
