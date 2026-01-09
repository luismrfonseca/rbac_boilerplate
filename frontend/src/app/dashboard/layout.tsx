"use client";

import { Sidebar } from '../../components/Sidebar';
import ProtectedRoute from '../../components/ProtectedRoute';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ProtectedRoute>
            <div style={{ display: 'flex' }}>
                <Sidebar />
                <main style={{ flex: 1, marginLeft: '250px', padding: '2rem', minHeight: '100vh' }}>
                    {children}
                </main>
            </div>
        </ProtectedRoute>
    );
}
