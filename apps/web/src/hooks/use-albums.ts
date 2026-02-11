/**
 * Albums Hooks
 * Custom hooks for albums data management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { albumsApi, type CreateAlbumDto, type UpdateAlbumDto, type AlbumDto } from '@/lib/api/albums';

// ============================================
// useAlbums - Get all albums
// ============================================

export function useAlbums() {
    const [albums, setAlbums] = useState<AlbumDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchAlbums = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await albumsApi.getAll();
            setAlbums(result);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch albums'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAlbums();
    }, [fetchAlbums]);

    const refetch = () => fetchAlbums();

    return { albums, isLoading, error, refetch };
}

// ============================================
// useAlbum - Get single album
// ============================================

export function useAlbum(id: string | null) {
    const [album, setAlbum] = useState<AlbumDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchAlbum = useCallback(async () => {
        if (!id) {
            setAlbum(null);
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);
            const result = await albumsApi.getOne(id);
            setAlbum(result);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch album'));
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchAlbum();
    }, [fetchAlbum]);

    const refetch = () => fetchAlbum();

    return { album, isLoading, error, refetch };
}

// ============================================
// useCreateAlbum - Create new album
// ============================================

export function useCreateAlbum() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const create = async (data: CreateAlbumDto): Promise<AlbumDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await albumsApi.create(data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to create album');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { create, isLoading, error };
}

// ============================================
// useUpdateAlbum - Update album
// ============================================

export function useUpdateAlbum() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const update = async (id: string, data: UpdateAlbumDto): Promise<AlbumDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await albumsApi.update(id, data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to update album');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { update, isLoading, error };
}

// ============================================
// useDeleteAlbum - Delete album
// ============================================

export function useDeleteAlbum() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const deleteAlbum = async (id: string): Promise<void> => {
        try {
            setIsLoading(true);
            setError(null);
            await albumsApi.delete(id);
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to delete album');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { deleteAlbum, isLoading, error };
}
