/**
 * Album Form Component
 * Reusable form for creating and editing albums
 */

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import type { AlbumDto, CreateAlbumDto } from '@/lib/api/albums';

// ============================================
// Validation Schema
// ============================================

const albumFormSchema = z.object({
    title: z.string().min(2, 'Tiêu đề phải có ít nhất 2 ký tự').max(200, 'Tiêu đề quá dài'),
    description: z.string().max(1000, 'Mô tả quá dài').optional().or(z.literal('')),
});

type AlbumFormData = z.infer<typeof albumFormSchema>;

// ============================================
// Component Props
// ============================================

interface AlbumFormProps {
    initialData?: Partial<AlbumDto>;
    onSubmit: (data: CreateAlbumDto) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    mode?: 'create' | 'edit';
}

export function AlbumForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
    mode = 'create',
}: AlbumFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<AlbumFormData>({
        resolver: zodResolver(albumFormSchema),
        defaultValues: {
            title: initialData?.title || '',
            description: initialData?.description || '',
        },
    });

    const handleFormSubmit = (data: AlbumFormData) => {
        const submitData: CreateAlbumDto = {
            title: data.title,
            description: data.description || undefined,
        };
        onSubmit(submitData);
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Title */}
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề album <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    id="title"
                    {...register('title')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Nhập tiêu đề album"
                />
                {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
            </div>

            {/* Description */}
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Mô tả
                </label>
                <textarea
                    id="description"
                    {...register('description')}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Mô tả về album này"
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                        Hủy
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center gap-2"
                >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {mode === 'create' ? 'Tạo album' : 'Cập nhật'}
                </button>
            </div>
        </form>
    );
}
