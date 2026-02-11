/**
 * Tradition Dialog Component
 * Modal dialog for creating and editing traditions
 */

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { TraditionForm } from './tradition-form';
import { useCreateTradition, useUpdateTradition } from '@/hooks/use-traditions';
import type { TraditionDto } from '@repo/shared/types';
import type { CreateTraditionDto } from '@/lib/api/traditions';

// ============================================
// Component Props
// ============================================

interface TraditionDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    initialData?: Partial<TraditionDto>;
    mode?: 'create' | 'edit';
    traditionId?: string;
}

export function TraditionDialog({
    isOpen,
    onClose,
    onSuccess,
    initialData,
    mode = 'create',
    traditionId,
}: TraditionDialogProps) {
    const { create, isLoading: isCreating } = useCreateTradition();
    const { update, isLoading: isUpdating } = useUpdateTradition();
    const [error, setError] = useState<string | null>(null);

    const isLoading = isCreating || isUpdating;

    if (!isOpen) return null;

    const handleSubmit = async (data: CreateTraditionDto) => {
        try {
            setError(null);

            if (mode === 'create') {
                await create(data);
            } else if (mode === 'edit' && traditionId) {
                await update(traditionId, data);
            }

            onSuccess?.();
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-lg shadow-xl">
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b bg-white">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {mode === 'create' ? 'Tạo truyền thống mới' : 'Chỉnh sửa truyền thống'}
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="p-1 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {error && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}

                    <TraditionForm
                        initialData={initialData}
                        onSubmit={handleSubmit}
                        onCancel={onClose}
                        isLoading={isLoading}
                        mode={mode}
                    />
                </div>
            </div>
        </div>
    );
}
