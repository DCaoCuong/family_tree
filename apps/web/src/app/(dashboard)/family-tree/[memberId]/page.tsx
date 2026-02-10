/**
 * Member Detail Page
 * Dedicated page for viewing and editing individual member details
 */

'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Edit, Trash2, Users, Calendar, MapPin, Briefcase } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useFamilyMember, useUpdateMember, useDeleteMember, useChildren, useSiblings } from '@/hooks/use-family-members';
import { MemberForm } from '@/components/features/family-tree/member-form';
import type { CreateMemberDto } from '@repo/shared/types';

interface PageProps {
    params: Promise<{ memberId: string }>;
}

export default function MemberDetailPage({ params }: PageProps) {
    const { memberId } = use(params);
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);

    const { data: member, isLoading } = useFamilyMember(memberId);
    const { data: children = [] } = useChildren(memberId);
    const { data: siblings = [] } = useSiblings(memberId);
    const updateMember = useUpdateMember();
    const deleteMember = useDeleteMember();

    const handleUpdate = async (data: CreateMemberDto) => {
        try {
            await updateMember.mutateAsync({ id: memberId, data });
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to update member:', error);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`Bạn có chắc chắn muốn xóa ${member?.fullName}?`)) return;

        try {
            await deleteMember.mutateAsync(memberId);
            router.push('/family-tree');
        } catch (error) {
            console.error('Failed to delete member:', error);
        }
    };

    // Format dates
    const formatDate = (date?: string, lunar?: string) => {
        if (!date && !lunar) return '—';
        const parts = [];
        if (date) parts.push(new Date(date).toLocaleDateString('vi-VN'));
        if (lunar) parts.push(`(${lunar})`);
        return parts.join(' ');
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    <p className="text-gray-500 text-sm">Đang tải...</p>
                </div>
            </div>
        );
    }

    if (!member) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="text-center space-y-3">
                    <p className="text-red-400">❌ Không tìm thấy thành viên</p>
                    <Link
                        href="/family-tree"
                        className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Quay lại gia phả
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Back Button */}
            <Link
                href="/family-tree"
                className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Quay lại gia phả
            </Link>

            {/* Main Card */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
                {isEditing ? (
                    <div className="p-6">
                        <MemberForm
                            initialData={member}
                            onSubmit={handleUpdate}
                            onCancel={() => setIsEditing(false)}
                            isLoading={updateMember.isPending}
                            mode="edit"
                        />
                    </div>
                ) : (
                    <>
                        {/* Header with Avatar */}
                        <div className="bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-slate-900 p-8 text-center space-y-4">
                            <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-5xl font-bold text-white border-4 border-white/20">
                                {member.avatar ? (
                                    <img
                                        src={member.avatar}
                                        alt={member.fullName}
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    member.fullName[0]?.toUpperCase()
                                )}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white">{member.fullName}</h1>
                                {member.alias && (
                                    <p className="text-gray-400 mt-2">"{member.alias}"</p>
                                )}
                                <div className="flex items-center justify-center gap-3 mt-4">
                                    <span className="px-4 py-1.5 rounded-full bg-blue-500/20 text-blue-400">
                                        {member.gender === 'MALE' ? '👨 Nam' : member.gender === 'FEMALE' ? '👩 Nữ' : '🧑 Khác'}
                                    </span>
                                    <span className="px-4 py-1.5 rounded-full bg-purple-500/20 text-purple-400">
                                        Đời {member.generation}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {/* Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Birth Date */}
                                <div className="bg-slate-800/50 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <Calendar className="w-5 h-5 text-emerald-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-400">Ngày sinh</p>
                                            <p className="text-white mt-1">
                                                {formatDate(member.birthDate, member.birthDateLunar)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Death Date */}
                                {member.deathDate && (
                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">Ngày mất</p>
                                                <p className="text-white mt-1">
                                                    {formatDate(member.deathDate, member.deathDateLunar)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Birth Place */}
                                {member.birthPlace && (
                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <MapPin className="w-5 h-5 text-blue-400 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">Nơi sinh</p>
                                                <p className="text-white mt-1">{member.birthPlace}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Current Place */}
                                {member.currentPlace && (
                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <MapPin className="w-5 h-5 text-purple-400 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">Nơi ở hiện tại</p>
                                                <p className="text-white mt-1">{member.currentPlace}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Occupation */}
                                {member.occupation && (
                                    <div className="bg-slate-800/50 rounded-lg p-4 md:col-span-2">
                                        <div className="flex items-start gap-3">
                                            <Briefcase className="w-5 h-5 text-amber-400 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">Nghề nghiệp</p>
                                                <p className="text-white mt-1">{member.occupation}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Biography */}
                            {member.biography && (
                                <div className="bg-slate-800/50 rounded-lg p-4">
                                    <p className="text-sm text-gray-400 mb-3 font-medium">Tiểu sử</p>
                                    <p className="text-white leading-relaxed">{member.biography}</p>
                                </div>
                            )}

                            {/* Relationships */}
                            {(children.length > 0 || siblings.length > 0) && (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                        <Users className="w-5 h-5" />
                                        Quan hệ gia đình
                                    </h3>

                                    {children.length > 0 && (
                                        <div>
                                            <p className="text-sm text-gray-400 mb-3">Con cái ({children.length})</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {children.map((child) => (
                                                    <Link
                                                        key={child.id}
                                                        href={`/family-tree/${child.id}`}
                                                        className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg transition-colors"
                                                    >
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                                            {child.fullName[0]}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-white text-sm font-medium truncate">{child.fullName}</p>
                                                            <p className="text-gray-500 text-xs">Đời {child.generation}</p>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {siblings.length > 0 && (
                                        <div>
                                            <p className="text-sm text-gray-400 mb-3">Anh chị em ({siblings.length})</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {siblings.map((sibling) => (
                                                    <Link
                                                        key={sibling.id}
                                                        href={`/family-tree/${sibling.id}`}
                                                        className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg transition-colors"
                                                    >
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-orange-600 flex items-center justify-center text-white font-semibold">
                                                            {sibling.fullName[0]}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-white text-sm font-medium truncate">{sibling.fullName}</p>
                                                            <p className="text-gray-500 text-xs">Đời {sibling.generation}</p>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-3 pt-4 border-t border-white/10">
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                                >
                                    <Edit className="w-4 h-4" />
                                    Chỉnh sửa
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="px-6 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
