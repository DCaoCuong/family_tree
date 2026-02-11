/**
 * Albums API Client
 * Type-safe API calls for album operations
 */

import { apiClient } from './client';

// ============================================
// Types
// ============================================

export interface AlbumDto {
    id: string;
    title: string;
    description?: string;
    coverImageId?: string;
    coverImage?: MediaDto;
    createdAt: string;
    updatedAt: string;
    mediaCount?: number;
    media?: MediaDto[];
}

export interface MediaDto {
    id: string;
    url: string;
    thumbnailUrl?: string;
    mimeType?: string;
    fileSize?: number;
    caption?: string;
    albumId?: string;
    order?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateAlbumDto {
    title: string;
    description?: string;
    coverImageId?: string;
}

export interface UpdateAlbumDto {
    title?: string;
    description?: string;
    coverImageId?: string;
}

// ============================================
// Albums API Client
// ============================================

export const albumsApi = {
    /**
     * Get all albums
     */
    getAll: async (): Promise<AlbumDto[]> => {
        return apiClient<AlbumDto[]>('/albums');
    },

    /**
     * Get a single album with its media
     */
    getOne: async (id: string): Promise<AlbumDto> => {
        return apiClient<AlbumDto>(`/albums/${id}`);
    },

    /**
     * Create a new album
     */
    create: async (data: CreateAlbumDto): Promise<AlbumDto> => {
        return apiClient<AlbumDto>('/albums', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update an album
     */
    update: async (id: string, data: UpdateAlbumDto): Promise<AlbumDto> => {
        return apiClient<AlbumDto>(`/albums/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete an album
     */
    delete: async (id: string): Promise<void> => {
        return apiClient<void>(`/albums/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Reorder media in an album
     */
    reorderMedia: async (albumId: string, mediaIds: string[]): Promise<void> => {
        return apiClient<void>(`/albums/${albumId}/reorder`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mediaIds }),
        });
    },
};
