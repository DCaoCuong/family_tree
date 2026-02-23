import type { TraditionDto, PaginationMeta, TraditionCategory } from '@repo/shared/types';
import apiClient, { getTenantSlug } from './client';

export interface TraditionsListResponse {
    data: TraditionDto[];
    meta: PaginationMeta;
}

export const traditionsApi = {
    /**
     * GET /api/:tenantSlug/traditions
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
        category?: TraditionCategory;
    }): Promise<TraditionsListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<TraditionsListResponse>(
            `/${slug}/traditions`,
            { params }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/traditions/:id
     */
    async getById(id: string): Promise<TraditionDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<TraditionDto>(
            `/${slug}/traditions/${id}`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/traditions
     */
    async create(data: Omit<TraditionDto, 'id'>): Promise<TraditionDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<TraditionDto>(
            `/${slug}/traditions`,
            data
        );
        return response.data;
    },

    /**
     * PATCH /api/:tenantSlug/traditions/:id
     */
    async update(id: string, data: Partial<TraditionDto>): Promise<TraditionDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.patch<TraditionDto>(
            `/${slug}/traditions/${id}`,
            data
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/traditions/:id
     */
    async remove(id: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/traditions/${id}`);
    },
};
