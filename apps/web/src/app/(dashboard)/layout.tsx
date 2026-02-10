'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { MobileNav } from '@/components/layout/mobile-nav';
import { useAuthStore } from '@/stores/auth.store';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { token, checkAuth } = useAuthStore();

    // Auth guard: redirect if not authenticated
    useEffect(() => {
        if (!token) {
            router.push('/login');
            return;
        }
        checkAuth();
    }, [token, router, checkAuth]);

    // Don't render dashboard until authenticated
    if (!token) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-500 text-sm">Đang tải...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white">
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
