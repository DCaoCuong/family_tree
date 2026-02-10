'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    TreePine,
    Clock,
    Scroll,
    Image,
    FileText,
    Settings,
    Home,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
    { label: 'Tổng quan', href: '/', icon: Home },
    { label: 'Gia phả', href: '/family-tree', icon: TreePine },
    { label: 'Dòng thời gian', href: '/timeline', icon: Clock },
    { label: 'Truyền thống', href: '/traditions', icon: Scroll },
    { label: 'Album ảnh', href: '/albums', icon: Image },
    { label: 'Bài viết', href: '/posts', icon: FileText },
    { label: 'Cài đặt', href: '/settings', icon: Settings },
];

export function MobileNav() {
    const pathname = usePathname();
    const { mobileMenuOpen, setMobileMenuOpen } = useUIStore();

    if (!mobileMenuOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
                onClick={() => setMobileMenuOpen(false)}
            />

            {/* Slide-in Panel */}
            <div className="fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-white/5 md:hidden animate-in slide-in-from-left duration-300">
                {/* Header */}
                <div className="flex items-center justify-between h-16 px-4 border-b border-white/5">
                    <Link
                        href="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3"
                    >
                        <span className="text-2xl">🏠</span>
                        <span className="text-lg font-bold text-white">Gia Phả</span>
                    </Link>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="py-4 px-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === '/'
                                ? pathname === '/'
                                : pathname.startsWith(item.href);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                                    isActive
                                        ? 'bg-blue-600/20 text-blue-400'
                                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                                )}
                            >
                                <Icon
                                    className={cn(
                                        'h-5 w-5 flex-shrink-0',
                                        isActive ? 'text-blue-400' : 'text-gray-500'
                                    )}
                                />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </>
    );
}
