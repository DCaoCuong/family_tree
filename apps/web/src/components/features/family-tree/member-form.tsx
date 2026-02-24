/**
 * Member Form Component
 * Reusable form for creating and editing family members
 */

'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import type { FamilyMemberDto, CreateMemberDto, Gender } from '@repo/shared/types';

// ============================================
// Validation Schema
// ============================================

const memberFormSchema = z.object({
    fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự').max(100, 'Họ tên quá dài'),
    birthName: z.string().max(100).optional().or(z.literal('')),
    alias: z.string().max(100).optional().or(z.literal('')),
    posthumousName: z.string().max(100).optional().or(z.literal('')),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER'] as const),
    generation: z.number().int().min(1, 'Đời phải lớn hơn 0'),
    birthDate: z.string().optional().or(z.literal('')),
    birthDateLunar: z.string().optional().or(z.literal('')),
    deathDate: z.string().optional().or(z.literal('')),
    deathDateLunar: z.string().optional().or(z.literal('')),
    birthPlace: z.string().max(200).optional().or(z.literal('')),
    birthLatitude: z.number().optional(),
    birthLongitude: z.number().optional(),
    currentPlace: z.string().max(200).optional().or(z.literal('')),
    currentLatitude: z.number().optional(),
    currentLongitude: z.number().optional(),
    occupation: z.string().max(200).optional().or(z.literal('')),
    biography: z.string().max(5000).optional().or(z.literal('')),
    fatherId: z.string().optional().or(z.literal('')),
    motherId: z.string().optional().or(z.literal('')),
    branchId: z.string().optional().or(z.literal('')),
});

type MemberFormData = z.infer<typeof memberFormSchema>;

// ============================================
// Component Props
// ============================================

interface MemberFormProps {
    initialData?: Partial<FamilyMemberDto>;
    onSubmit: (data: CreateMemberDto) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    mode?: 'create' | 'edit';
}

export function MemberForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
    mode = 'create',
}: MemberFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors, isDirty },
        watch,
    } = useForm<MemberFormData>({
        resolver: zodResolver(memberFormSchema),
        defaultValues: {
            fullName: initialData?.fullName || '',
            birthName: initialData?.birthName || '',
            alias: initialData?.alias || '',
            posthumousName: initialData?.posthumousName || '',
            gender: initialData?.gender || 'MALE',
            generation: initialData?.generation || 1,
            birthDate: initialData?.birthDate || '',
            birthDateLunar: initialData?.birthDateLunar || '',
            deathDate: initialData?.deathDate || '',
            deathDateLunar: initialData?.deathDateLunar || '',
            birthPlace: initialData?.birthPlace || '',
            birthLatitude: initialData?.birthLatitude,
            birthLongitude: initialData?.birthLongitude,
            currentPlace: initialData?.currentPlace || '',
            currentLatitude: initialData?.currentLatitude,
            currentLongitude: initialData?.currentLongitude,
            occupation: initialData?.occupation || '',
            biography: initialData?.biography || '',
            fatherId: initialData?.fatherId || '',
            motherId: initialData?.motherId || '',
            branchId: initialData?.branchId || '',
        },
    });

    const handleFormSubmit = (data: MemberFormData) => {
        // Convert empty strings to undefined
        const cleanedData = Object.entries(data).reduce((acc, [key, value]) => {
            acc[key] = value === '' ? undefined : value;
            return acc;
        }, {} as any);

        onSubmit(cleanedData);
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Thông tin cơ bản</h3>

                {/* Full Name */}
                <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-300 mb-2">
                        Họ và tên <span className="text-red-400">*</span>
                    </label>
                    <input
                        {...register('fullName')}
                        type="text"
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Nguyễn Văn A"
                    />
                    {errors.fullName && (
                        <p className="mt-1 text-sm text-red-400">{errors.fullName.message}</p>
                    )}
                </div>

                {/* Gender & Generation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="gender" className="block text-sm font-medium text-gray-300 mb-2">
                            Giới tính <span className="text-red-400">*</span>
                        </label>
                        <select
                            {...register('gender')}
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="MALE">Nam</option>
                            <option value="FEMALE">Nữ</option>
                            <option value="OTHER">Khác</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="generation" className="block text-sm font-medium text-gray-300 mb-2">
                            Đời <span className="text-red-400">*</span>
                        </label>
                        <input
                            {...register('generation', { valueAsNumber: true })}
                            type="number"
                            min="1"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.generation && (
                            <p className="mt-1 text-sm text-red-400">{errors.generation.message}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Cultural Names Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-white/10">
                    <span className="text-base">🏮</span>
                    <h3 className="text-lg font-semibold text-white">Tên theo văn hoá</h3>
                </div>
                <p className="text-xs text-gray-500">Các tên theo truyền thống gia phả Việt Nam</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="birthName" className="block text-sm font-medium text-gray-300 mb-1">
                            Tên húy
                            <span className="ml-1 text-xs text-gray-500 font-normal">(Húy danh)</span>
                        </label>
                        <input
                            {...register('birthName')}
                            id="birthName"
                            type="text"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                            placeholder="Tên khai sinh"
                        />
                    </div>
                    <div>
                        <label htmlFor="alias" className="block text-sm font-medium text-gray-300 mb-1">
                            Tên tự
                            <span className="ml-1 text-xs text-gray-500 font-normal">(Tự danh)</span>
                        </label>
                        <input
                            {...register('alias')}
                            id="alias"
                            type="text"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                            placeholder="Bí danh / Biệt hiệu"
                        />
                    </div>
                    <div>
                        <label htmlFor="posthumousName" className="block text-sm font-medium text-gray-300 mb-1">
                            Thụy hiệu
                            <span className="ml-1 text-xs text-gray-500 font-normal">(Tên sau khi mất)</span>
                        </label>
                        <input
                            {...register('posthumousName')}
                            id="posthumousName"
                            type="text"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                            placeholder="Thụy danh"
                        />
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Ngày tháng</h3>

                {/* Birth Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="birthDate" className="block text-sm font-medium text-gray-300 mb-2">
                            Ngày sinh (Dương lịch)
                        </label>
                        <input
                            {...register('birthDate')}
                            type="date"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="birthDateLunar" className="block text-sm font-medium text-gray-300 mb-2">
                            Ngày sinh (Âm lịch)
                        </label>
                        <input
                            {...register('birthDateLunar')}
                            type="text"
                            placeholder="dd/mm/yyyy"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                {/* Death Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="deathDate" className="block text-sm font-medium text-gray-300 mb-2">
                            Ngày mất (Dương lịch)
                        </label>
                        <input
                            {...register('deathDate')}
                            type="date"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="deathDateLunar" className="block text-sm font-medium text-gray-300 mb-2">
                            Ngày mất (Âm lịch)
                        </label>
                        <input
                            {...register('deathDateLunar')}
                            type="text"
                            placeholder="dd/mm/yyyy"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* Locations */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Địa điểm</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="birthPlace" className="block text-sm font-medium text-gray-300 mb-2">
                            Nơi sinh
                        </label>
                        <input
                            {...register('birthPlace')}
                            type="text"
                            placeholder="Thành phố, Tỉnh"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="currentPlace" className="block text-sm font-medium text-gray-300 mb-2">
                            Nơi ở hiện tại
                        </label>
                        <input
                            {...register('currentPlace')}
                            type="text"
                            placeholder="Thành phố, Tỉnh"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex gap-2">
                        <input
                            {...register('birthLatitude', { valueAsNumber: true })}
                            type="number"
                            step="any"
                            placeholder="Vĩ độ nơi sinh"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                            {...register('birthLongitude', { valueAsNumber: true })}
                            type="number"
                            step="any"
                            placeholder="Kinh độ nơi sinh"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex gap-2">
                        <input
                            {...register('currentLatitude', { valueAsNumber: true })}
                            type="number"
                            step="any"
                            placeholder="Vĩ độ hiện tại"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                            {...register('currentLongitude', { valueAsNumber: true })}
                            type="number"
                            step="any"
                            placeholder="Kinh độ hiện tại"
                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* Additional Info */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Thông tin bổ sung</h3>

                <div>
                    <label htmlFor="occupation" className="block text-sm font-medium text-gray-300 mb-2">
                        Nghề nghiệp
                    </label>
                    <input
                        {...register('occupation')}
                        type="text"
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label htmlFor="biography" className="block text-sm font-medium text-gray-300 mb-2">
                        Tiểu sử
                    </label>
                    <textarea
                        {...register('biography')}
                        rows={4}
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        placeholder="Ghi chú về tiểu sử, thành tích..."
                    />
                </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4 border-t border-white/10">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
                        disabled={isLoading}
                    >
                        Hủy
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isLoading || (mode === 'edit' && !isDirty)}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-gray-500 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {mode === 'create' ? 'Tạo mới' : 'Cập nhật'}
                </button>
            </div>
        </form>
    );
};
