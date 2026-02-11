/**
 * Media API Client
 * Type-safe API calls for media operations
 */

import { apiClient } from './client';
import type { MediaDto } from './albums';

// ============================================
// Types
// ============================================

export interface CreateMediaDto {
    url: string;
    thumbnailUrl?: string;
    mimeType?: string;
    fileSize?: number;
    caption?: string;
    albumId?: string;
    order?: number;
}

export interface UpdateMediaDto {
    caption?: string;
    albumId?: string;
    order?: number;
}

export interface QueryMediaParams {
    albumId?: string;
    memberId?: string;
    eventId?: string;
}

// ============================================
// Media API Client
// ============================================

export const mediaApi = {
    /**
     * Get all media (with optional filtering)
     */
    getAll: async (params: QueryMediaParams = {}): Promise<MediaDto[]> => {
        const queryParams = new URLSearchParams();
        if (params.albumId) queryParams.append('albumId', params.albumId);
        if (params.memberId) queryParams.append('memberId', params.memberId);
        if (params.eventId) queryParams.append('eventId', params.eventId);

        const query = queryParams.toString();
        return apiClient<MediaDto[]>(`/media${query ? `?${query}` : ''}`);
    },

    /**
     * Get a single media item
     */
    getOne: async (id: string): Promise<MediaDto> => {
        return apiClient<MediaDto>(`/media/${id}`);
    },

    /**
     * Create a new media item
     */
    create: async (data: CreateMediaDto): Promise<MediaDto> => {
        return apiClient<MediaDto>('/media', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update a media item
     */
    update: async (id: string, data: UpdateMediaDto): Promise<MediaDto> => {
        return apiClient<MediaDto>(`/media/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete a media item
     */
    delete: async (id: string): Promise<void> => {
        return apiClient<void>(`/media/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Get media by member
     */
    getByMember: async (memberId: string): Promise<MediaDto[]> => {
        return apiClient<MediaDto[]>(`/media/member/${memberId}`);
    },

    /**
     * Get media by event
     */
    getByEvent: async (eventId: string): Promise<MediaDto[]> => {
        return apiClient<MediaDto[]>(`/media/event/${eventId}`);
    },
};
