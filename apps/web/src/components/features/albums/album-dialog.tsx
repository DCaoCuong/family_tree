/**
 * Album Dialog Component
 * Modal dialog for creating and editing albums
 */

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { AlbumForm } from './album-form';
import { useCreateAlbum, useUpdateAlbum } from '@/hooks/use-albums';
import type { AlbumDto, CreateAlbumDto } from '@/lib/api/albums';

// ============================================
// Component Props
// ============================================

interface AlbumDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    initialData?: Partial<AlbumDto>;
    mode?: 'create' | 'edit';
    albumId?: string;
}

export function AlbumDialog({
    isOpen,
    onClose,
    onSuccess,
    initialData,
    mode = 'create',
    albumId,
}: AlbumDialogProps) {
    const { create, isLoading: isCreating } = useCreateAlbum();
    const { update, isLoading: isUpdating } = useUpdateAlbum();
    const [error, setError] = useState<string | null>(null);

    const isLoading = isCreating || isUpdating;

    if (!isOpen) return null;

    const handleSubmit = async (data: CreateAlbumDto) => {
        try {
            setError(null);

            if (mode === 'create') {
                await create(data);
            } else if (mode === 'edit' && albumId) {
                await update(albumId, data);
            }

            onSuccess?.();
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-lg shadow-xl">
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b bg-white">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {mode === 'create' ? 'Tạo album mới' : 'Chỉnh sửa album'}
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

                    <AlbumForm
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
