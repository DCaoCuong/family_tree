import type { PostDto, PaginationMeta, Visibility } from '@repo/shared/types';
import apiClient, { getTenantSlug } from './client';

export interface PostsListResponse {
    data: PostDto[];
    meta: PaginationMeta;
}

export interface CommentDto {
    id: string;
    content: string;
    authorId: string;
    authorName: string;
    createdAt: string;
}

export const postsApi = {
    /**
     * GET /api/:tenantSlug/posts
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
        published?: boolean;
    }): Promise<PostsListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<PostsListResponse>(
            `/${slug}/posts`,
            { params }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/posts/:id
     */
    async getById(id: string): Promise<PostDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<PostDto>(
            `/${slug}/posts/${id}`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/posts
     */
    async create(data: {
        title: string;
        content: string;
        excerpt?: string;
        visibility?: Visibility;
        published?: boolean;
    }): Promise<PostDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<PostDto>(
            `/${slug}/posts`,
            data
        );
        return response.data;
    },

    /**
     * PATCH /api/:tenantSlug/posts/:id
     */
    async update(id: string, data: Partial<PostDto>): Promise<PostDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.patch<PostDto>(
            `/${slug}/posts/${id}`,
            data
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/posts/:id
     */
    async remove(id: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/posts/${id}`);
    },

    // ---- Comments ----

    /**
     * GET /api/:tenantSlug/posts/:postId/comments
     */
    async getComments(postId: string): Promise<CommentDto[]> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<CommentDto[]>(
            `/${slug}/posts/${postId}/comments`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/posts/:postId/comments
     */
    async createComment(postId: string, data: { content: string }): Promise<CommentDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<CommentDto>(
            `/${slug}/posts/${postId}/comments`,
            data
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/posts/:postId/comments/:commentId
     */
    async removeComment(postId: string, commentId: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/posts/${postId}/comments/${commentId}`);
    },
};
