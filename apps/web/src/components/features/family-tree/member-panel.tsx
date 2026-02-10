/**
 * Member Panel Component
 * Side panel displaying detailed member information
 */

'use client';

import { X, Edit, Trash2, Users, Calendar, MapPin, Briefcase, Heart } from 'lucide-react';
import { useState } from 'react';
import { MemberForm } from './member-form';
import { useUpdateMember, useDeleteMember } from '@/hooks/use-family-members';
import type { FamilyMemberDto, CreateMemberDto } from '@repo/shared/types';

interface MemberPanelProps {
    member: FamilyMemberDto | null;
    onClose: () => void;
    onMemberClick?: (id: string) => void;
}

export function MemberPanel({ member, onClose, onMemberClick }: MemberPanelProps) {
    const [isEditing, setIsEditing] = useState(false);
    const updateMember = useUpdateMember();
    const deleteMember = useDeleteMember();

    if (!member) return null;

    const handleUpdate = async (data: CreateMemberDto) => {
        try {
            await updateMember.mutateAsync({ id: member.id, data });
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to update member:', error);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`Bạn có chắc chắn muốn xóa ${member.fullName}?`)) return;

        try {
            await deleteMember.mutateAsync(member.id);
            onClose();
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

    return (
        <>
            {/* Backdrop for mobile */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
                onClick={onClose}
            />

            {/* Panel */}
            <div className="fixed right-0 top-0 h-full w-full md:w-[480px] bg-slate-900 border-l border-white/10 z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-white/10 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white">
                        {isEditing ? 'Chỉnh sửa thông tin' : 'Thông tin thành viên'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {isEditing ? (
                        <MemberForm
                            initialData={member}
                            onSubmit={handleUpdate}
                            onCancel={() => setIsEditing(false)}
                            isLoading={updateMember.isPending}
                            mode="edit"
                        />
                    ) : (
                        <>
                            {/* Profile Section */}
                            <div className="text-center space-y-4">
                                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-3xl font-bold text-white">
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
                                    <h3 className="text-2xl font-bold text-white">{member.fullName}</h3>
                                    {member.alias && (
                                        <p className="text-sm text-gray-400 mt-1">"{member.alias}"</p>
                                    )}
                                    <div className="flex items-center justify-center gap-2 mt-2">
                                        <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm">
                                            {member.gender === 'MALE' ? '👨 Nam' : member.gender === 'FEMALE' ? '👩 Nữ' : '🧑 Khác'}
                                        </span>
                                        <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-sm">
                                            Đời {member.generation}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Info Sections */}
                            <div className="space-y-4">
                                {/* Birth Info */}
                                <div className="bg-slate-800/50 rounded-lg p-4 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <Calendar className="w-5 h-5 text-emerald-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-400">Ngày sinh</p>
                                            <p className="text-white">
                                                {formatDate(member.birthDate, member.birthDateLunar)}
                                            </p>
                                        </div>
                                    </div>
                                    {member.deathDate && (
                                        <div className="flex items-start gap-3">
                                            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">Ngày mất</p>
                                                <p className="text-white">
                                                    {formatDate(member.deathDate, member.deathDateLunar)}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Location Info */}
                                {(member.birthPlace || member.currentPlace) && (
                                    <div className="bg-slate-800/50 rounded-lg p-4 space-y-3">
                                        {member.birthPlace && (
                                            <div className="flex items-start gap-3">
                                                <MapPin className="w-5 h-5 text-blue-400 mt-0.5" />
                                                <div className="flex-1">
                                                    <p className="text-sm text-gray-400">Nơi sinh</p>
                                                    <p className="text-white">{member.birthPlace}</p>
                                                </div>
                                            </div>
                                        )}
                                        {member.currentPlace && (
                                            <div className="flex items-start gap-3">
                                                <MapPin className="w-5 h-5 text-purple-400 mt-0.5" />
                                                <div className="flex-1">
                                                    <p className="text-sm text-gray-400">Nơi ở hiện tại</p>
                                                    <p className="text-white">{member.currentPlace}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Occupation */}
                                {member.occupation && (
                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <Briefcase className="w-5 h-5 text-amber-400 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">Nghề nghiệp</p>
                                                <p className="text-white">{member.occupation}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Biography */}
                                {member.biography && (
                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <p className="text-sm text-gray-400 mb-2">Tiểu sử</p>
                                        <p className="text-white text-sm leading-relaxed">{member.biography}</p>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-4 border-t border-white/10">
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                >
                                    <Edit className="w-4 h-4" />
                                    Chỉnh sửa
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
