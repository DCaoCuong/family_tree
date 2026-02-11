/**
 * Traditions Hooks
 * Custom hooks for traditions data management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { traditionsApi, type QueryTraditionsParams, type CreateTraditionDto } from '@/lib/api/traditions';
import type { TraditionDto } from '@repo/shared/types';

// ============================================
// useTraditions - Get filtered traditions
// ============================================

export function useTraditions(params: QueryTraditionsParams = {}) {
    const [traditions, setTraditions] = useState<TraditionDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchTraditions = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await traditionsApi.getAll(params);
            setTraditions(result);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch traditions'));
        } finally {
            setIsLoading(false);
        }
    }, [JSON.stringify(params)]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        fetchTraditions();
    }, [fetchTraditions]);

    const refetch = () => fetchTraditions();

    return { traditions, isLoading, error, refetch };
}

// ============================================
// useTradition - Get single tradition
// ============================================

export function useTradition(id: string | null) {
    const [tradition, setTradition] = useState<TraditionDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!id) {
            setTradition(null);
            setIsLoading(false);
            return;
        }

        const fetchTradition = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const result = await traditionsApi.getOne(id);
                setTradition(result);
            } catch (err) {
                setError(err instanceof Error ? err : new Error('Failed to fetch tradition'));
            } finally {
                setIsLoading(false);
            }
        };

        fetchTradition();
    }, [id]);

    return { tradition, isLoading, error };
}

// ============================================
// useCreateTradition - Create new tradition
// ============================================

export function useCreateTradition() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const create = async (data: CreateTraditionDto): Promise<TraditionDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await traditionsApi.create(data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to create tradition');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { create, isLoading, error };
}

// ============================================
// useUpdateTradition - Update tradition
// ============================================

export function useUpdateTradition() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const update = async (id: string, data: Partial<CreateTraditionDto>): Promise<TraditionDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await traditionsApi.update(id, data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to update tradition');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { update, isLoading, error };
}

// ============================================
// useDeleteTradition - Delete tradition
// ============================================

export function useDeleteTradition() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const deleteTradition = async (id: string): Promise<void> => {
        try {
            setIsLoading(true);
            setError(null);
            await traditionsApi.delete(id);
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to delete tradition');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { deleteTradition, isLoading, error };
}
