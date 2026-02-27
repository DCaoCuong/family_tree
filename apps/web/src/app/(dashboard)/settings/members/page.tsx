/**
 * Tenant Members Management Page
 */

'use client';

import { useState } from 'react';
import {
    UserPlus,
    MoreHorizontal,
    Shield,
    Trash2,
    Loader2,
    Mail,
    User,
    Check
} from 'lucide-react';
import { useTenantMembers } from '@/hooks/use-tenant-members';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const ROLE_LABELS: Record<string, string> = {
    OWNER: 'Chủ sở hữu',
    ADMIN: 'Quản trị viên',
    EDITOR: 'Biên tập viên',
    MEMBER: 'Thành viên',
    GUEST: 'Khách'
};

const ROLE_COLORS: Record<string, string> = {
    OWNER: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800',
    ADMIN: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800',
    EDITOR: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800',
    MEMBER: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800',
    GUEST: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800'
};

export default function MembersPage() {
    // Current tenant slug (hardcoded to match current app pattern)
    const tenantSlug = 'ho-nguyen-van-chi-ca';

    const {
        members,
        isLoading,
        addMember,
        updateMember,
        removeMember,
        isAdding
    } = useTenantMembers(tenantSlug);

    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('MEMBER');
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            await addMember({ email: inviteEmail, role: inviteRole });
            setInviteEmail('');
            setIsInviteOpen(false);
        } catch (err: any) {
            setError(err.message || 'Không thể mời thành viên');
        }
    };

    const handleUpdateRole = async (userId: string, newRole: string) => {
        try {
            await updateMember({ userId, role: newRole });
        } catch (err: any) {
            alert(err.message || 'Không thể cập nhật quyền');
        }
    };

    const handleRemove = async (userId: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa thành viên này khỏi gia tộc?')) {
            try {
                await removeMember(userId);
            } catch (err: any) {
                alert(err.message || 'Không thể xóa thành viên');
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Thành viên gia tộc</h1>
                    <p className="text-muted-foreground mt-1">
                        Quản lý những người có quyền truy cập và chỉnh sửa gia phả.
                    </p>
                </div>
                <button
                    onClick={() => setIsInviteOpen(!isInviteOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all shadow-sm"
                >
                    <UserPlus className="w-4 h-4" />
                    Mời thành viên
                </button>
            </div>

            {isInviteOpen && (
                <div className="bg-card border border-border-subtle rounded-xl p-6 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
                    <h2 className="text-lg font-semibold mb-4">Mời thành viên mới</h2>
                    <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="email"
                                placeholder="Địa chỉ email..."
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-background border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                                required
                            />
                        </div>
                        <select
                            value={inviteRole}
                            onChange={(e) => setInviteRole(e.target.value)}
                            className="px-4 py-2 bg-background border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                        >
                            {Object.entries(ROLE_LABELS).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            disabled={isAdding}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 min-w-[120px]"
                        >
                            {isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Gửi lời mời'}
                        </button>
                    </form>
                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                </div>
            )}

            <div className="bg-card border border-border-subtle rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-muted/30 border-b border-border-subtle">
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Thành viên</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Vai trò</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ngày tham gia</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle">
                            {members.map((member: any) => (
                                <tr key={member.id} className="hover:bg-muted/10 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-blue-600 border border-blue-100 dark:border-blue-900 overflow-hidden">
                                                {member.user.avatar ? (
                                                    <img src={member.user.avatar} alt={member.user.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <User className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">{member.user.name}</p>
                                                <p className="text-xs text-muted-foreground">{member.user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${ROLE_COLORS[member.role]}`}>
                                                {ROLE_LABELS[member.role]}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {format(new Date(member.createdAt), 'dd MMM, yyyy', { locale: vi })}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <select
                                                value={member.role}
                                                onChange={(e) => handleUpdateRole(member.user.id, e.target.value)}
                                                className="text-xs bg-background border border-border-subtle rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all opacity-0 group-hover:opacity-100 hover:opacity-100"
                                            >
                                                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                                                    <option key={value} value={value}>{label}</option>
                                                ))}
                                            </select>
                                            <button
                                                onClick={() => handleRemove(member.user.id)}
                                                className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/5 rounded transition-all"
                                                title="Xóa thành viên"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {members.length === 0 && (
                    <div className="p-12 text-center">
                        <p className="text-muted-foreground">Không tìm thấy thành viên nào.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
