/**
 * Timeline API Client
 * Type-safe API calls for timeline operations
 */

import { apiClient } from './client';
import type { TimelineEventDto, EventType, PaginationMeta } from '@repo/shared/types';

// ============================================
// Request/Response Types
// ============================================

export interface QueryTimelineParams {
    page?: number;
    limit?: number;
    memberId?: string;
    eventType?: EventType;
    startDate?: string;
    endDate?: string;
    search?: string;
    minImportance?: number;
}

export interface PaginatedTimelineEvents {
    data: TimelineEventDto[];
    meta: PaginationMeta;
}

export interface CreateTimelineEventDto {
    title: string;
    description?: string;
    eventType: EventType;
    eventDate: string;
    eventDateLunar?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
    importance?: number;
    memberId?: string;
}

// ============================================
// API Client
// ============================================

export const timelineApi = {
    /**
     * Get all timeline events (paginated, filtered)
     */
    getAll: async (params: QueryTimelineParams = {}): Promise<PaginatedTimelineEvents> => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.memberId) queryParams.append('memberId', params.memberId);
        if (params.eventType) queryParams.append('eventType', params.eventType);
        if (params.startDate) queryParams.append('startDate', params.startDate);
        if (params.endDate) queryParams.append('endDate', params.endDate);
        if (params.search) queryParams.append('search', params.search);
        if (params.minImportance) queryParams.append('minImportance', params.minImportance.toString());

        const query = queryParams.toString();
        return apiClient<PaginatedTimelineEvents>(
            `/timeline${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get a single timeline event by ID
     */
    getOne: async (id: string): Promise<TimelineEventDto> => {
        return apiClient<TimelineEventDto>(`/timeline/${id}`);
    },

    /**
     * Create a new timeline event
     */
    create: async (data: CreateTimelineEventDto): Promise<TimelineEventDto> => {
        return apiClient<TimelineEventDto>('/timeline', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update an existing timeline event
     */
    update: async (id: string, data: Partial<CreateTimelineEventDto>): Promise<TimelineEventDto> => {
        return apiClient<TimelineEventDto>(`/timeline/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete a timeline event
     */
    delete: async (id: string): Promise<void> => {
        return apiClient<void>(`/timeline/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Get upcoming events
     */
    getUpcoming: async (days: number = 30): Promise<TimelineEventDto[]> => {
        return apiClient<TimelineEventDto[]>(`/timeline/upcoming?days=${days}`);
    },

    /**
     * Get events for a specific member
     */
    getByMember: async (memberId: string): Promise<TimelineEventDto[]> => {
        return apiClient<TimelineEventDto[]>(`/timeline/member/${memberId}`);
    },

    /**
     * Get events for a specific year
     */
    getByYear: async (year: number): Promise<TimelineEventDto[]> => {
        return apiClient<TimelineEventDto[]>(`/timeline/year/${year}`);
    },

    /**
     * Get events grouped by type
     */
    getGrouped: async (): Promise<Record<EventType, TimelineEventDto[]>> => {
        return apiClient<Record<EventType, TimelineEventDto[]>>('/timeline/grouped');
    },
};
