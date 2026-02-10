/**
 * Add Member Dialog 
 * Modal dialog for adding new family members
 */

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { MemberForm } from './member-form';
import { useCreateMember } from '@/hooks/use-family-members';
import type { CreateMemberDto } from '@repo/shared/types';

interface AddMemberDialogProps {
    isOpen: boolean;
    onClose: () => void;
    defaultGeneration?: number;
    parentId?: string;
    parentName?: string;
}

export function AddMemberDialog({
    isOpen,
    onClose,
    defaultGeneration = 1,
    parentId,
    parentName,
}: AddMemberDialogProps) {
    const createMember = useCreateMember();

    const handleSubmit = async (data: CreateMemberDto) => {
        try {
            await createMember.mutateAsync(data);
            onClose();
        } catch (error) {
            console.error('Failed to create member:', error);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-in fade-in duration-200"
                onClick={onClose}
            />

            {/* Dialog */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                        <div>
                            <h2 className="text-xl font-bold text-white">
                                Thêm thành viên mới
                            </h2>
                            {parentName && (
                                <p className="text-sm text-gray-400 mt-1">
                                    Con của <span className="text-blue-400">{parentName}</span>
                                </p>
                            )}
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="px-6 py-4 overflow-y-auto max-h-[calc(90vh-80px)]">
                        <MemberForm
                            initialData={{
                                generation: defaultGeneration,
                                fatherId: parentId,
                            }}
                            onSubmit={handleSubmit}
                            onCancel={onClose}
                            isLoading={createMember.isPending}
                            mode="create"
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
