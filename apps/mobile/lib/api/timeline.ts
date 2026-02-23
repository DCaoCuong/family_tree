import type { TimelineEventDto, PaginationMeta, EventType } from '@repo/shared/types';
import apiClient, { getTenantSlug } from './client';

export interface TimelineListResponse {
    data: TimelineEventDto[];
    meta: PaginationMeta;
}

export const timelineApi = {
    /**
     * GET /api/:tenantSlug/timeline
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
        eventType?: EventType;
        memberId?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<TimelineListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<TimelineListResponse>(
            `/${slug}/timeline`,
            { params }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/timeline/:id
     */
    async getById(id: string): Promise<TimelineEventDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<TimelineEventDto>(
            `/${slug}/timeline/${id}`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/timeline
     */
    async create(data: Omit<TimelineEventDto, 'id' | 'memberName'>): Promise<TimelineEventDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<TimelineEventDto>(
            `/${slug}/timeline`,
            data
        );
        return response.data;
    },

    /**
     * PATCH /api/:tenantSlug/timeline/:id
     */
    async update(id: string, data: Partial<TimelineEventDto>): Promise<TimelineEventDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.patch<TimelineEventDto>(
            `/${slug}/timeline/${id}`,
            data
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/timeline/:id
     */
    async remove(id: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/timeline/${id}`);
    },
};
