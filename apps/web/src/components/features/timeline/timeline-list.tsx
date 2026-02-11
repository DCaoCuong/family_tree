/**
 * Timeline List Component
 * Chronological display of timeline events
 */

'use client';

import { format } from 'date-fns';
import { MapPin, Star, Edit2, Trash2, User } from 'lucide-react';
import type { TimelineEventDto } from '@repo/shared/types';
import { getEventIcon, getEventColor, getEventBgColor, getEventLabel } from './event-type-icons';

// ============================================
// Component Props
// ============================================

interface TimelineListProps {
    events: TimelineEventDto[];
    showLunarDate?: boolean;
    onEventClick?: (event: TimelineEventDto) => void;
    onEdit?: (event: TimelineEventDto) => void;
    onDelete?: (eventId: string) => void;
    isLoading?: boolean;
}

export function TimelineList({
    events,
    showLunarDate = false,
    onEventClick,
    onEdit,
    onDelete,
    isLoading = false,
}: TimelineListProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (events.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">Chưa có sự kiện nào</p>
            </div>
        );
    }

    return (
        <div className="relative">
            {/* Vertical Timeline Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200" />

            {/* Events */}
            <div className="space-y-6">
                {events.map((event) => {
                    const Icon = getEventIcon(event.eventType);
                    const iconColor = getEventColor(event.eventType);
                    const bgColor = getEventBgColor(event.eventType);

                    return (
                        <div key={event.id} className="relative flex gap-4">
                            {/* Icon Circle */}
                            <div className={`relative z-10 flex-shrink-0 w-16 h-16 flex items-center justify-center rounded-full ${bgColor}`}>
                                <Icon className={`w-8 h-8 ${iconColor}`} />
                            </div>

                            {/* Event Card */}
                            <div
                                className="flex-1 bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => onEventClick?.(event)}
                            >
                                {/* Header */}
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${bgColor} ${iconColor} mt-1`}>
                                            {getEventLabel(event.eventType)}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    {(onEdit || onDelete) && (
                                        <div className="flex gap-2 ml-4">
                                            {onEdit && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onEdit(event);
                                                    }}
                                                    className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                    title="Chỉnh sửa"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                            )}
                                            {onDelete && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (confirm('Bạn có chắc chắn muốn xóa sự kiện này?')) {
                                                            onDelete(event.id);
                                                        }
                                                    }}
                                                    className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Date */}
                                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                    <span className="font-medium">
                                        {showLunarDate && event.eventDateLunar
                                            ? `🌙 ${event.eventDateLunar}`
                                            : format(new Date(event.eventDate), 'dd/MM/yyyy')}
                                    </span>
                                    {!showLunarDate && event.eventDateLunar && (
                                        <span className="text-gray-400">({event.eventDateLunar})</span>
                                    )}
                                </div>

                                {/* Description */}
                                {event.description && (
                                    <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                                        {event.description}
                                    </p>
                                )}

                                {/* Footer Info */}
                                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                    {/* Member */}
                                    {event.memberName && (
                                        <div className="flex items-center gap-1">
                                            <User className="w-3 h-3" />
                                            <span>{event.memberName}</span>
                                        </div>
                                    )}

                                    {/* Location */}
                                    {event.location && (
                                        <div className="flex items-center gap-1">
                                            <MapPin className="w-3 h-3" />
                                            <span>{event.location}</span>
                                        </div>
                                    )}

                                    {/* Importance */}
                                    {event.importance && event.importance > 0 && (
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: event.importance }).map((_, i) => (
                                                <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
