import type { AlbumDto, PaginationMeta, Visibility } from '@repo/shared/types';
import apiClient, { getTenantSlug } from './client';

export interface AlbumsListResponse {
    data: AlbumDto[];
    meta: PaginationMeta;
}

export const albumsApi = {
    /**
     * GET /api/:tenantSlug/albums
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
    }): Promise<AlbumsListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<AlbumsListResponse>(
            `/${slug}/albums`,
            { params }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/albums/:id
     */
    async getById(id: string): Promise<AlbumDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<AlbumDto>(
            `/${slug}/albums/${id}`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/albums
     */
    async create(data: {
        title: string;
        description?: string;
        visibility?: Visibility;
    }): Promise<AlbumDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<AlbumDto>(
            `/${slug}/albums`,
            data
        );
        return response.data;
    },

    /**
     * PATCH /api/:tenantSlug/albums/:id
     */
    async update(id: string, data: Partial<AlbumDto>): Promise<AlbumDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.patch<AlbumDto>(
            `/${slug}/albums/${id}`,
            data
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/albums/:id
     */
    async remove(id: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/albums/${id}`);
    },
};
