'use client';

import { TreePine, Clock, Scroll, Image, FileText, Users, TrendingUp, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';

interface StatCard {
    label: string;
    value: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    href: string;
}

const stats: StatCard[] = [
    {
        label: 'Thành viên',
        value: '—',
        icon: Users,
        color: 'from-blue-500 to-blue-600',
        href: '/family-tree',
    },
    {
        label: 'Sự kiện',
        value: '—',
        icon: Calendar,
        color: 'from-emerald-500 to-emerald-600',
        href: '/timeline',
    },
    {
        label: 'Truyền thống',
        value: '—',
        icon: Scroll,
        color: 'from-amber-500 to-amber-600',
        href: '/traditions',
    },
    {
        label: 'Ảnh & Video',
        value: '—',
        icon: Image,
        color: 'from-purple-500 to-purple-600',
        href: '/albums',
    },
];

interface QuickAction {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
    color: string;
}

const quickActions: QuickAction[] = [
    {
        label: 'Xem gia phả',
        description: 'Xem sơ đồ phả hệ',
        icon: TreePine,
        href: '/family-tree',
        color: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    },
    {
        label: 'Dòng thời gian',
        description: 'Sự kiện gia đình',
        icon: Clock,
        href: '/timeline',
        color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
    {
        label: 'Truyền thống',
        description: 'Phong tục, lễ hội',
        icon: Scroll,
        href: '/traditions',
        color: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    },
    {
        label: 'Bài viết',
        description: 'Chia sẻ câu chuyện',
        icon: FileText,
        href: '/posts',
        color: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    },
];

export default function DashboardPage() {
    const { user } = useAuthStore();

    const greeting = (() => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Chào buổi sáng';
        if (hour < 18) return 'Chào buổi chiều';
        return 'Chào buổi tối';
    })();

    const displayName = user
        ? [user.firstName, user.lastName].filter(Boolean).join(' ') || 'bạn'
        : 'bạn';

    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-slate-900 border border-white/5 p-6 lg:p-8">
                <div className="relative z-10">
                    <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">
                        {greeting}, {displayName}! 👋
                    </h1>
                    <p className="text-gray-400 max-w-lg">
                        Quản lý gia phả và lưu giữ truyền thống gia đình của bạn.
                    </p>
                </div>
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-10 -right-20 w-60 h-60 bg-purple-500/5 rounded-full blur-3xl" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <Link
                            key={stat.label}
                            href={stat.href}
                            className="group bg-slate-900/50 border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all duration-200"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                    <Icon className="h-5 w-5 text-white" />
                                </div>
                                <TrendingUp className="h-4 w-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                            <p className="text-sm text-gray-500">{stat.label}</p>
                        </Link>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-lg font-semibold text-white mb-4">Truy cập nhanh</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <Link
                                key={action.label}
                                href={action.href}
                                className={`flex items-center gap-4 p-4 rounded-xl border ${action.color} hover:scale-[1.02] transition-all duration-200`}
                            >
                                <Icon className="h-8 w-8 flex-shrink-0" />
                                <div>
                                    <p className="font-medium text-white">{action.label}</p>
                                    <p className="text-xs text-gray-500">{action.description}</p>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
