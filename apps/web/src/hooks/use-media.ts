/**
 * Media Hooks
 * Custom hooks for media data management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { mediaApi, type CreateMediaDto, type UpdateMediaDto, type QueryMediaParams } from '@/lib/api/media';
import type { MediaDto } from '@/lib/api/albums';

// ============================================
// useMedia - Get filtered media
// ============================================

export function useMedia(params: QueryMediaParams = {}) {
    const [media, setMedia] = useState<MediaDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchMedia = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await mediaApi.getAll(params);
            setMedia(result);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch media'));
        } finally {
            setIsLoading(false);
        }
    }, [JSON.stringify(params)]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        fetchMedia();
    }, [fetchMedia]);

    const refetch = () => fetchMedia();

    return { media, isLoading, error, refetch };
}

// ============================================
// useCreateMedia - Create new media
// ============================================

export function useCreateMedia() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const create = async (data: CreateMediaDto): Promise<MediaDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await mediaApi.create(data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to create media');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { create, isLoading, error };
}

// ============================================
// useUpdateMedia - Update media
// ============================================

export function useUpdateMedia() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const update = async (id: string, data: UpdateMediaDto): Promise<MediaDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await mediaApi.update(id, data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to update media');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { update, isLoading, error };
}

// ============================================
// useDeleteMedia - Delete media
// ============================================

export function useDeleteMedia() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const deleteMedia = async (id: string): Promise<void> => {
        try {
            setIsLoading(true);
            setError(null);
            await mediaApi.delete(id);
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to delete media');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { deleteMedia, isLoading, error };
}
