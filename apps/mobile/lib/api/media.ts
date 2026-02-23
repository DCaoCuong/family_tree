import type { MediaDto, PaginationMeta } from '@repo/shared/types';
import apiClient, { getTenantSlug } from './client';

export interface MediaListResponse {
    data: MediaDto[];
    meta: PaginationMeta;
}

export const mediaApi = {
    /**
     * GET /api/:tenantSlug/media
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
        mimeType?: string;
    }): Promise<MediaListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<MediaListResponse>(
            `/${slug}/media`,
            { params }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/media/:id
     */
    async getById(id: string): Promise<MediaDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<MediaDto>(
            `/${slug}/media/${id}`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/media
     * Upload media (multipart/form-data)
     */
    async upload(formData: FormData): Promise<MediaDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<MediaDto>(
            `/${slug}/media`,
            formData,
            {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 60000, // Longer timeout for uploads
            }
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/media/:id
     */
    async remove(id: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/media/${id}`);
    },
};
