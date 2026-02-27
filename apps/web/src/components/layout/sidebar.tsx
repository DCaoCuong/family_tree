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
    ChevronLeft,
    ChevronRight,
    Home,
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

export function Sidebar() {
    const pathname = usePathname();
    const { sidebarCollapsed, toggleSidebarCollapse } = useUIStore();

    return (
        <aside
            className={cn(
                'hidden md:flex flex-col h-screen bg-sidebar border-r border-border-subtle transition-all duration-300 ease-in-out sticky top-0',
                sidebarCollapsed ? 'w-[72px]' : 'w-64'
            )}
        >
            {/* Logo */}
            <div className="flex items-center h-16 px-4 border-b border-border-subtle">
                <Link href="/" className="flex items-center gap-3 overflow-hidden">
                    <span className="text-2xl flex-shrink-0">🏠</span>
                    {!sidebarCollapsed && (
                        <span className="text-lg font-bold text-foreground whitespace-nowrap">
                            Gia Phả
                        </span>
                    )}
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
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
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                                isActive
                                    ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400'
                                    : 'text-sidebar-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5'
                            )}
                            title={sidebarCollapsed ? item.label : undefined}
                        >
                            <Icon
                                className={cn(
                                    'h-5 w-5 flex-shrink-0 transition-colors',
                                    isActive
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                                )}
                            />
                            {!sidebarCollapsed && (
                                <span className="whitespace-nowrap">{item.label}</span>
                            )}
                            {isActive && !sidebarCollapsed && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <div className="border-t border-border-subtle p-3">
                <button
                    onClick={toggleSidebarCollapse}
                    className="flex items-center justify-center w-full p-2 rounded-lg text-sidebar-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    title={sidebarCollapsed ? 'Mở rộng' : 'Thu gọn'}
                >
                    {sidebarCollapsed ? (
                        <ChevronRight className="h-5 w-5" />
                    ) : (
                        <ChevronLeft className="h-5 w-5" />
                    )}
                </button>
            </div>
        </aside>
    );
}
