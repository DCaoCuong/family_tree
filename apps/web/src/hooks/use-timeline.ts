/**
 * Timeline Hooks
 * Custom hooks for timeline data management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { timelineApi, type QueryTimelineParams, type CreateTimelineEventDto } from '@/lib/api/timeline';
import type { TimelineEventDto } from '@repo/shared/types';
import { ApiClientError } from '@/lib/api/client';

// ============================================
// useTimeline - Get filtered timeline events
// ============================================

export function useTimeline(params: QueryTimelineParams = {}) {
    const [events, setEvents] = useState<TimelineEventDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number } | null>(null);

    const fetchEvents = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await timelineApi.getAll(params);
            setEvents(result.data);
            setMeta(result.meta);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch timeline events'));
        } finally {
            setIsLoading(false);
        }
    }, [JSON.stringify(params)]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const refetch = () => fetchEvents();

    return { events, isLoading, error, meta, refetch };
}

// ============================================
// useTimelineEvent - Get single event
// ============================================

export function useTimelineEvent(id: string | null) {
    const [event, setEvent] = useState<TimelineEventDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!id) {
            setEvent(null);
            setIsLoading(false);
            return;
        }

        const fetchEvent = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const result = await timelineApi.getOne(id);
                setEvent(result);
            } catch (err) {
                setError(err instanceof Error ? err : new Error('Failed to fetch event'));
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvent();
    }, [id]);

    return { event, isLoading, error };
}

// ============================================
// useCreateTimelineEvent - Create new event
// ============================================

export function useCreateTimelineEvent() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const create = async (data: CreateTimelineEventDto): Promise<TimelineEventDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await timelineApi.create(data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to create event');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { create, isLoading, error };
}

// ============================================
// useUpdateTimelineEvent - Update event
// ============================================

export function useUpdateTimelineEvent() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const update = async (id: string, data: Partial<CreateTimelineEventDto>): Promise<TimelineEventDto | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const result = await timelineApi.update(id, data);
            return result;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to update event');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { update, isLoading, error };
}

// ============================================
// useDeleteTimelineEvent - Delete event
// ============================================

export function useDeleteTimelineEvent() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const deleteEvent = async (id: string): Promise<void> => {
        try {
            setIsLoading(true);
            setError(null);
            await timelineApi.delete(id);
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to delete event');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { deleteEvent, isLoading, error };
}
