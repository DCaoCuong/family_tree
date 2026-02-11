/**
 * Posts API Client
 * Type-safe API calls for posts and comments operations
 */

import { apiClient } from './client';

// ============================================
// Types
// ============================================

export type Visibility = 'PUBLIC' | 'FAMILY' | 'PRIVATE';

export interface PostDto {
    id: string;
    title: string;
    content: string;
    excerpt?: string;
    slug: string;
    visibility: Visibility;
    published: boolean;
    publishedAt?: string;
    createdAt: string;
    updatedAt: string;
    author: {
        id: string;
        name: string;
        avatar?: string;
    };
}

export interface PostWithCommentsDto extends PostDto {
    comments: CommentDto[];
}

export interface CommentDto {
    id: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    author: {
        id: string;
        name: string;
        avatar?: string;
    };
}

export interface CreatePostDto {
    title: string;
    content: string;
    excerpt?: string;
    slug?: string;
    visibility?: Visibility;
    published?: boolean;
}

export interface UpdatePostDto {
    title?: string;
    content?: string;
    excerpt?: string;
    slug?: string;
    visibility?: Visibility;
    published?: boolean;
}

export interface CreateCommentDto {
    content: string;
}

export interface UpdateCommentDto {
    content: string;
}

export interface QueryPostsParams {
    published?: boolean;
    page?: number;
    limit?: number;
}

// ============================================
// Posts API Client
// ============================================

export const postsApi = {
    /**
     * Get all posts with optional filtering
     */
    getAll: async (params: QueryPostsParams = {}): Promise<PostDto[]> => {
        const queryParams = new URLSearchParams();
        if (params.published !== undefined) {
            queryParams.append('published', params.published.toString());
        }
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());

        const query = queryParams.toString();
        return apiClient<PostDto[]>(`/posts${query ? `?${query}` : ''}`);
    },

    /**
     * Get a single post by slug (with comments)
     */
    getBySlug: async (slug: string): Promise<PostWithCommentsDto> => {
        return apiClient<PostWithCommentsDto>(`/posts/by-slug/${slug}`);
    },

    /**
     * Get a single post with comments
     */
    getOne: async (id: string): Promise<PostWithCommentsDto> => {
        return apiClient<PostWithCommentsDto>(`/posts/${id}`);
    },

    /**
     * Create a new post
     */
    create: async (data: CreatePostDto): Promise<PostDto> => {
        return apiClient<PostDto>('/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update a post
     */
    update: async (id: string, data: UpdatePostDto): Promise<PostDto> => {
        return apiClient<PostDto>(`/posts/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete a post
     */
    delete: async (id: string): Promise<void> => {
        return apiClient<void>(`/posts/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Create a comment on a post
     */
    createComment: async (postId: string, data: CreateCommentDto): Promise<CommentDto> => {
        return apiClient<CommentDto>(`/posts/${postId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update a comment
     */
    updateComment: async (postId: string, commentId: string, data: UpdateCommentDto): Promise<CommentDto> => {
        return apiClient<CommentDto>(`/posts/${postId}/comments/${commentId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete a comment
     */
    deleteComment: async (postId: string, commentId: string): Promise<void> => {
        return apiClient<void>(`/posts/${postId}/comments/${commentId}`, {
            method: 'DELETE',
        });
    },
};
