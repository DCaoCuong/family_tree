/**
 * Event Form Component
 * Reusable form for creating and editing timeline events
 */

'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import type { TimelineEventDto, EventType } from '@repo/shared/types';
import type { CreateTimelineEventDto } from '@/lib/api/timeline';
import { getEventLabel } from './event-type-icons';

// ============================================
// Validation Schema
// ============================================

const eventFormSchema = z.object({
    title: z.string().min(2, 'Tiêu đề phải có ít nhất 2 ký tự').max(200, 'Tiêu đề quá dài'),
    description: z.string().max(2000, 'Mô tả quá dài').optional().or(z.literal('')),
    eventType: z.enum(['BIRTH', 'DEATH', 'MARRIAGE', 'ACHIEVEMENT', 'MIGRATION', 'HISTORICAL', 'OTHER']),
    eventDate: z.string().min(1, 'Ngày sự kiện là bắt buộc'),
    eventDateLunar: z.string().max(100).optional().or(z.literal('')),
    location: z.string().max(200).optional().or(z.literal('')),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    importance: z.number().min(1).max(5).optional(),
    memberId: z.string().optional().or(z.literal('')),
});

type EventFormData = z.infer<typeof eventFormSchema>;

// ============================================
// Component Props
// ============================================

interface EventFormProps {
    initialData?: Partial<TimelineEventDto>;
    onSubmit: (data: CreateTimelineEventDto) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    mode?: 'create' | 'edit';
}

export function EventForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
    mode = 'create',
}: EventFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm<EventFormData>({
        resolver: zodResolver(eventFormSchema),
        defaultValues: {
            title: initialData?.title || '',
            description: initialData?.description || '',
            eventType: initialData?.eventType || 'OTHER',
            eventDate: initialData?.eventDate ? initialData.eventDate.split('T')[0] : '',
            eventDateLunar: initialData?.eventDateLunar || '',
            location: initialData?.location || '',
            latitude: initialData?.latitude,
            longitude: initialData?.longitude,
            importance: initialData?.importance || 3,
            memberId: initialData?.memberId || '',
        },
    });

    const importance = watch('importance') || 3;

    const handleFormSubmit = (data: EventFormData) => {
        const submitData: CreateTimelineEventDto = {
            title: data.title,
            description: data.description || undefined,
            eventType: data.eventType as EventType,
            eventDate: new Date(data.eventDate).toISOString(),
            eventDateLunar: data.eventDateLunar || undefined,
            location: data.location || undefined,
            latitude: data.latitude,
            longitude: data.longitude,
            importance: data.importance,
            memberId: data.memberId || undefined,
        };
        onSubmit(submitData);
    };

    const eventTypes: EventType[] = ['BIRTH', 'DEATH', 'MARRIAGE', 'ACHIEVEMENT', 'MIGRATION', 'HISTORICAL', 'OTHER'];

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
                    placeholder="Nhập tiêu đề sự kiện"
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
                    placeholder="Mô tả chi tiết về sự kiện"
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
            </div>

            {/* Event Type */}
            <div>
                <label htmlFor="eventType" className="block text-sm font-medium text-gray-700 mb-1">
                    Loại sự kiện <span className="text-red-500">*</span>
                </label>
                <select
                    id="eventType"
                    {...register('eventType')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                    {eventTypes.map((type) => (
                        <option key={type} value={type}>
                            {getEventLabel(type)}
                        </option>
                    ))}
                </select>
                {errors.eventType && (
                    <p className="mt-1 text-sm text-red-600">{errors.eventType.message}</p>
                )}
            </div>

            {/* Event Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="eventDate" className="block text-sm font-medium text-gray-700 mb-1">
                        Ngày (Dương lịch) <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="date"
                        id="eventDate"
                        {...register('eventDate')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    />
                    {errors.eventDate && (
                        <p className="mt-1 text-sm text-red-600">{errors.eventDate.message}</p>
                    )}
                </div>

                <div>
                    <label htmlFor="eventDateLunar" className="block text-sm font-medium text-gray-700 mb-1">
                        Ngày (Âm lịch)
                    </label>
                    <input
                        type="text"
                        id="eventDateLunar"
                        {...register('eventDateLunar')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                        placeholder="VD: 15/08/Giáp Tý"
                    />
                    {errors.eventDateLunar && (
                        <p className="mt-1 text-sm text-red-600">{errors.eventDateLunar.message}</p>
                    )}
                </div>
            </div>

            {/* Location */}
            <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Địa điểm
                </label>
                <input
                    type="text"
                    id="location"
                    {...register('location')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Nhập địa điểm"
                />
                {errors.location && (
                    <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
                )}
            </div>

            {/* GIS Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="latitude" className="block text-sm font-medium text-gray-700 mb-1">
                        Vĩ độ
                    </label>
                    <input
                        type="number"
                        step="any"
                        id="latitude"
                        {...register('latitude', { valueAsNumber: true })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                        placeholder="Vĩ độ"
                    />
                </div>
                <div>
                    <label htmlFor="longitude" className="block text-sm font-medium text-gray-700 mb-1">
                        Kinh độ
                    </label>
                    <input
                        type="number"
                        step="any"
                        id="longitude"
                        {...register('longitude', { valueAsNumber: true })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                        placeholder="Kinh độ"
                    />
                </div>
            </div>

            {/* Importance */}
            <div>
                <label htmlFor="importance" className="block text-sm font-medium text-gray-700 mb-1">
                    Mức độ quan trọng: {importance}/5
                </label>
                <input
                    type="range"
                    id="importance"
                    min="1"
                    max="5"
                    step="1"
                    {...register('importance', { valueAsNumber: true })}
                    className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1 - Thấp</span>
                    <span>3 - Trung bình</span>
                    <span>5 - Cao</span>
                </div>
            </div>

            {/* Member ID - Hidden for now, will be enhanced later with member search */}
            <input type="hidden" {...register('memberId')} />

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
                    {mode === 'create' ? 'Tạo sự kiện' : 'Cập nhật'}
                </button>
            </div>
        </form>
    );
}
