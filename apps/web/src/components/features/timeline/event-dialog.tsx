/**
 * Event Dialog Component
 * Modal dialog for creating and editing timeline events
 */

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { EventForm } from './event-form';
import { useCreateTimelineEvent, useUpdateTimelineEvent } from '@/hooks/use-timeline';
import type { TimelineEventDto } from '@repo/shared/types';
import type { CreateTimelineEventDto } from '@/lib/api/timeline';

// ============================================
// Component Props
// ============================================

interface EventDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    initialData?: Partial<TimelineEventDto>;
    mode?: 'create' | 'edit';
    eventId?: string;
}

export function EventDialog({
    isOpen,
    onClose,
    onSuccess,
    initialData,
    mode = 'create',
    eventId,
}: EventDialogProps) {
    const { create, isLoading: isCreating } = useCreateTimelineEvent();
    const { update, isLoading: isUpdating } = useUpdateTimelineEvent();
    const [error, setError] = useState<string | null>(null);

    const isLoading = isCreating || isUpdating;

    if (!isOpen) return null;

    const handleSubmit = async (data: CreateTimelineEventDto) => {
        try {
            setError(null);

            if (mode === 'create') {
                await create(data);
            } else if (mode === 'edit' && eventId) {
                await update(eventId, data);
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
                        {mode === 'create' ? 'Tạo sự kiện mới' : 'Chỉnh sửa sự kiện'}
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

                    <EventForm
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
