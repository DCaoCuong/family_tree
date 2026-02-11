/**
 * Timeline Page
 * Main page for displaying and managing timeline events
 */

import type { Metadata } from 'next';
import { generateListPageMetadata } from '@/lib/seo';

export const metadata: Metadata = generateListPageMetadata(
    'Dòng thời gian',
    'Quản lý các sự kiện lịch sử gia đình',
    '/timeline'
);

'use client';

import { useState } from 'react';
import { Plus, Calendar, Filter, Search, Moon } from 'lucide-react';
import { TimelineList } from '@/components/features/timeline/timeline-list';
import { EventDialog } from '@/components/features/timeline/event-dialog';
import { useTimeline, useDeleteTimelineEvent } from '@/hooks/use-timeline';
import type { EventType, TimelineEventDto } from '@repo/shared/types';
import type { QueryTimelineParams } from '@/lib/api/timeline';
import { getEventLabel } from '@/components/features/timeline/event-type-icons';

export default function TimelinePage() {
    // State
    const [filters, setFilters] = useState<QueryTimelineParams>({
        page: 1,
        limit: 20,
    });
    const [showLunarDate, setShowLunarDate] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<TimelineEventDto | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Hooks
    const { events, isLoading, error, refetch } = useTimeline(filters);
    const { deleteEvent } = useDeleteTimelineEvent();

    // Handlers
    const handleFilter = (key: keyof QueryTimelineParams, value: any) => {
        setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    };

    const handleSearch = () => {
        handleFilter('search', searchTerm);
    };

    const handleCreateNew = () => {
        setEditingEvent(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (event: TimelineEventDto) => {
        setEditingEvent(event);
        setIsDialogOpen(true);
    };

    const handleDelete = async (eventId: string) => {
        try {
            await deleteEvent(eventId);
            refetch();
        } catch (error) {
            console.error('Failed to delete event:', error);
        }
    };

    const handleDialogClose = () => {
        setIsDialogOpen(false);
        setEditingEvent(null);
    };

    const handleSuccess = () => {
        refetch();
    };

    const eventTypes: (EventType | 'ALL')[] = ['ALL', 'BIRTH', 'DEATH', 'MARRIAGE', 'ACHIEVEMENT', 'MIGRATION', 'HISTORICAL', 'OTHER'];

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Dòng thời gian</h1>
                        <p className="text-gray-600 mt-1">Quản lý các sự kiện lịch sử gia đình</p>
                    </div>
                    <button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Tạo sự kiện
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter className="w-5 h-5 text-gray-500" />
                        <h2 className="text-lg font-semibold text-gray-900">Bộ lọc</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Date Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Từ ngày
                            </label>
                            <input
                                type="date"
                                value={filters.startDate || ''}
                                onChange={(e) => handleFilter('startDate', e.target.value || undefined)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Đến ngày
                            </label>
                            <input
                                type="date"
                                value={filters.endDate || ''}
                                onChange={(e) => handleFilter('endDate', e.target.value || undefined)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Event Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Loại sự kiện
                            </label>
                            <select
                                value={filters.eventType || 'ALL'}
                                onChange={(e) => handleFilter('eventType', e.target.value === 'ALL' ? undefined : e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {eventTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type === 'ALL' ? 'Tất cả' : getEventLabel(type as EventType)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Importance */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Mức độ quan trọng tối thiểu
                            </label>
                            <select
                                value={filters.minImportance || 1}
                                onChange={(e) => handleFilter('minImportance', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value={1}>1 - Tất cả</option>
                                <option value={2}>2 - Trung bình</option>
                                <option value={3}>3 - Quan trọng</option>
                                <option value={4}>4 - Rất quan trọng</option>
                                <option value={5}>5 - Cực kỳ quan trọng</option>
                            </select>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="mt-4 flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tìm kiếm
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    placeholder="Tìm kiếm theo tiêu đề hoặc mô tả..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                        <button
                            onClick={handleSearch}
                            className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors"
                        >
                            Tìm kiếm
                        </button>
                    </div>

                    {/* Lunar Toggle */}
                    <div className="mt-4 flex items-center gap-2">
                        <button
                            onClick={() => setShowLunarDate(!showLunarDate)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${showLunarDate
                                ? 'bg-purple-100 text-purple-700 border-2 border-purple-300'
                                : 'bg-gray-100 text-gray-700 border-2 border-gray-300'
                                }`}
                        >
                            <Moon className="w-4 h-4" />
                            {showLunarDate ? 'Đang hiển thị âm lịch' : 'Hiển thị âm lịch'}
                        </button>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-800">Lỗi: {error.message}</p>
                    </div>
                )}

                {/* Timeline List */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <TimelineList
                        events={events}
                        showLunarDate={showLunarDate}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        isLoading={isLoading}
                    />
                </div>
            </div>

            {/* Event Dialog */}
            <EventDialog
                isOpen={isDialogOpen}
                onClose={handleDialogClose}
                onSuccess={handleSuccess}
                initialData={editingEvent || undefined}
                mode={editingEvent ? 'edit' : 'create'}
                eventId={editingEvent?.id}
            />
        </div>
    );
}
