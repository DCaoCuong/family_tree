'use client';

import { useRouter } from 'next/navigation';
import {
    Menu,
    Bell,
    Search,
    LogOut,
    User,
    Settings,
    ChevronDown,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils';

export function Header() {
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const { toggleMobileMenu } = useUIStore();
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setUserMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    const displayName = user
        ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email
        : 'Guest';

    const initials = user
        ? (user.firstName?.[0] || '') + (user.lastName?.[0] || '') || user.email[0]?.toUpperCase()
        : 'G';

    return (
        <header className="sticky top-0 z-30 h-16 bg-header backdrop-blur-xl border-b border-border-subtle transition-colors">
            <div className="flex items-center justify-between h-full px-4 lg:px-6">
                {/* Left: Mobile menu button + Search */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleMobileMenu}
                        className="md:hidden p-2 rounded-lg text-sidebar-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <div className="hidden sm:flex items-center gap-2 bg-black/5 dark:bg-white/5 rounded-lg px-3 py-2 border border-border-subtle focus-within:border-blue-500/50 transition-colors">
                        <Search className="h-4 w-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            className="bg-transparent text-sm text-foreground placeholder-gray-500 outline-none w-48 lg:w-64"
                        />
                        <kbd className="hidden lg:inline-flex items-center gap-1 text-[10px] text-gray-500 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded font-mono">
                            ⌘K
                        </kbd>
                    </div>
                </div>

                {/* Right: Notifications + User */}
                <div className="flex items-center gap-2">
                    {/* Notifications */}
                    <button
                        className="relative p-2 rounded-lg text-sidebar-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        aria-label="Notifications"
                    >
                        <Bell className="h-5 w-5" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
                    </button>

                    {/* User Dropdown */}
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            className="flex items-center gap-2 p-1.5 pr-3 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                                {initials}
                            </div>
                            <span className="hidden sm:block text-sm text-sidebar-foreground max-w-[120px] truncate">
                                {displayName}
                            </span>
                            <ChevronDown
                                className={cn(
                                    'hidden sm:block h-4 w-4 text-sidebar-foreground transition-transform duration-200',
                                    userMenuOpen && 'rotate-180'
                                )}
                            />
                        </button>

                        {/* Dropdown Menu */}
                        {userMenuOpen && (
                            <div className="absolute right-0 mt-2 w-56 bg-card border border-border-subtle rounded-xl shadow-xl shadow-black/10 py-1 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
                                <div className="px-4 py-3 border-b border-border-subtle">
                                    <p className="text-sm font-medium text-foreground truncate">
                                        {displayName}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                        {user?.email}
                                    </p>
                                </div>

                                <div className="py-1">
                                    <button
                                        onClick={() => {
                                            setUserMenuOpen(false);
                                            router.push('/settings');
                                        }}
                                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-sidebar-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground transition-colors"
                                    >
                                        <User className="h-4 w-4" />
                                        Hồ sơ cá nhân
                                    </button>
                                    <button
                                        onClick={() => {
                                            setUserMenuOpen(false);
                                            router.push('/settings');
                                        }}
                                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-sidebar-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground transition-colors"
                                    >
                                        <Settings className="h-4 w-4" />
                                        Cài đặt
                                    </button>
                                </div>

                                <div className="border-t border-border-subtle py-1">
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-300 transition-colors"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Đăng xuất
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
