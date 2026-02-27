/**
 * Tradition Form Component
 * Reusable form for creating and editing traditions
 */

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import type { TraditionDto, TraditionCategory } from '@repo/shared/types';
import type { CreateTraditionDto } from '@/lib/api/traditions';

// ============================================
// Validation Schema
// ============================================

const traditionFormSchema = z.object({
    title: z.string().min(2, 'Tiêu đề phải có ít nhất 2 ký tự').max(200, 'Tiêu đề quá dài'),
    description: z.string().max(5000, 'Mô tả quá dài').optional().or(z.literal('')),
    category: z.enum(['FESTIVAL', 'CEREMONY', 'CUISINE', 'CRAFT', 'RULE', 'OTHER']),
    recurringDate: z.string().max(50).optional().or(z.literal('')),
});

type TraditionFormData = z.infer<typeof traditionFormSchema>;

// ============================================
// Category Labels
// ============================================

const categoryLabels: Record<TraditionCategory, string> = {
    FESTIVAL: 'Lễ hội',
    CEREMONY: 'Nghi lễ',
    CUISINE: 'Ẩm thực',
    CRAFT: 'Thủ công',
    RULE: 'Quy tắc',
    OTHER: 'Khác',
};

// ============================================
// Component Props
// ============================================

interface TraditionFormProps {
    initialData?: Partial<TraditionDto>;
    onSubmit: (data: CreateTraditionDto) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    mode?: 'create' | 'edit';
}

export function TraditionForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
    mode = 'create',
}: TraditionFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<TraditionFormData>({
        resolver: zodResolver(traditionFormSchema),
        defaultValues: {
            title: initialData?.title || '',
            description: initialData?.description || '',
            category: initialData?.category || 'OTHER',
            recurringDate: initialData?.recurringDate || '',
        },
    });

    const handleFormSubmit = (data: TraditionFormData) => {
        const submitData: CreateTraditionDto = {
            title: data.title,
            description: data.description || undefined,
            category: data.category as TraditionCategory,
            recurringDate: data.recurringDate || undefined,
        };
        onSubmit(submitData);
    };

    const categories: TraditionCategory[] = ['FESTIVAL', 'CEREMONY', 'CUISINE', 'CRAFT', 'RULE', 'OTHER'];

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Title */}
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    id="title"
                    {...register('title')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Nhập tiêu đề truyền thống"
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
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Mô tả chi tiết về truyền thống này"
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
            </div>

            {/* Category */}
            <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Danh mục <span className="text-red-500">*</span>
                </label>
                <select
                    id="category"
                    {...register('category')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {categoryLabels[category]}
                        </option>
                    ))}
                </select>
                {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
            </div>

            {/* Recurring Date */}
            <div>
                <label htmlFor="recurringDate" className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày lặp lại (Âm lịch)
                </label>
                <input
                    type="text"
                    id="recurringDate"
                    {...register('recurringDate')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="VD: 1-1 (mùng 1 tháng 1), 5-5 (mùng 5 tháng 5)"
                />
                <p className="mt-1 text-xs text-gray-500">
                    Định dạng: tháng-ngày (VD: 1-1 cho Tết Nguyên Đán, 8-15 cho Tết Trung Thu)
                </p>
                {errors.recurringDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.recurringDate.message}</p>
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
                    {mode === 'create' ? 'Tạo truyền thống' : 'Cập nhật'}
                </button>
            </div>
        </form>
    );
}
