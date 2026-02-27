'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { MobileNav } from '@/components/layout/mobile-nav';
import { useAuthStore } from '@/stores/auth.store';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { token, checkAuth } = useAuthStore();

    const pathname = usePathname();

    // Auth guard: redirect if not authenticated (except for landing page)
    useEffect(() => {
        if (!token && pathname !== '/') {
            router.push('/login');
            return;
        }
        if (token) {
            checkAuth();
        }
    }, [token, router, checkAuth, pathname]);

    // Don't render dashboard until authenticated (except for landing page)
    if (!token && pathname !== '/') {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-muted-foreground text-sm">Đang tải...</p>
                </div>
            </div>
        );
    }

    // For landing page when not logged in, just render children without sidebar/header
    if (!token && pathname === '/') {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors">
            <div className="flex">
                {/* Desktop Sidebar */}
                <Sidebar />

                {/* Mobile Navigation */}
                <MobileNav />

                {/* Main Content */}
                <div className="flex-1 flex flex-col min-h-screen">
                    <Header />
                    <main className="flex-1 p-4 lg:p-6">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
