/**
 * Traditions API Client
 * Type-safe API calls for traditions operations
 */

import { apiClient } from './client';
import type { TraditionDto, TraditionCategory } from '@repo/shared/types';

// ============================================
// Request/Response Types
// ============================================

export interface QueryTraditionsParams {
    category?: TraditionCategory;
    search?: string;
}

export interface CreateTraditionDto {
    title: string;
    description?: string;
    category: TraditionCategory;
    recurringDate?: string;
}

// ============================================
// API Client
// ============================================

export const traditionsApi = {
    /**
     * Get all traditions (with optional filtering)
     */
    getAll: async (params: QueryTraditionsParams = {}): Promise<TraditionDto[]> => {
        const queryParams = new URLSearchParams();
        if (params.category) queryParams.append('category', params.category);
        if (params.search) queryParams.append('search', params.search);

        const query = queryParams.toString();
        return apiClient<TraditionDto[]>(
            `/traditions${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get a single tradition by ID
     */
    getOne: async (id: string): Promise<TraditionDto> => {
        return apiClient<TraditionDto>(`/traditions/${id}`);
    },

    /**
     * Create a new tradition
     */
    create: async (data: CreateTraditionDto): Promise<TraditionDto> => {
        return apiClient<TraditionDto>('/traditions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update an existing tradition
     */
    update: async (id: string, data: Partial<CreateTraditionDto>): Promise<TraditionDto> => {
        return apiClient<TraditionDto>(`/traditions/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete a tradition
     */
    delete: async (id: string): Promise<void> => {
        return apiClient<void>(`/traditions/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Get traditions grouped by category
     */
    getGrouped: async (): Promise<Record<TraditionCategory, TraditionDto[]>> => {
        return apiClient<Record<TraditionCategory, TraditionDto[]>>('/traditions/grouped');
    },

    /**
     * Get traditions with recurring dates
     */
    getRecurring: async (): Promise<TraditionDto[]> => {
        return apiClient<TraditionDto[]>('/traditions/recurring');
    },

    /**
     * Get traditions by lunar month
     */
    getByLunarMonth: async (month: number): Promise<TraditionDto[]> => {
        return apiClient<TraditionDto[]>(`/traditions/month/${month}`);
    },
};
