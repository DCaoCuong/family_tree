/**
 * Posts Hooks
 * React Query hooks for posts and comments operations
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    postsApi,
    type PostDto,
    type PostWithCommentsDto,
    type CreatePostDto,
    type UpdatePostDto,
    type CreateCommentDto,
    type UpdateCommentDto,
    type QueryPostsParams,
} from '@/lib/api/posts';

// ============================================
// Query Keys
// ============================================

const POSTS_QUERY_KEY = 'posts';
const POST_QUERY_KEY = 'post';

// ============================================
// Posts Hooks
// ============================================

/**
 * Hook to fetch all posts with optional filtering
 */
export function usePosts(params: QueryPostsParams = {}) {
    const query = useQuery({
        queryKey: [POSTS_QUERY_KEY, params],
        queryFn: () => postsApi.getAll(params),
    });

    return {
        posts: query.data || [],
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}

/**
 * Hook to fetch a single post with comments
 */
export function usePost(id: string) {
    const query = useQuery({
        queryKey: [POST_QUERY_KEY, id],
        queryFn: () => postsApi.getOne(id),
        enabled: !!id,
    });

    return {
        post: query.data,
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}

/**
 * Hook to fetch a post by slug
 */
export function usePostBySlug(slug: string) {
    const query = useQuery({
        queryKey: [POST_QUERY_KEY, 'slug', slug],
        queryFn: () => postsApi.getBySlug(slug),
        enabled: !!slug,
    });

    return {
        post: query.data,
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}

/**
 * Hook to create a post
 */
export function useCreatePost() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data: CreatePostDto) => postsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [POSTS_QUERY_KEY] });
        },
    });

    return {
        create: mutation.mutateAsync,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}

/**
 * Hook to update a post
 */
export function useUpdatePost() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdatePostDto }) =>
            postsApi.update(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: [POSTS_QUERY_KEY] });
            queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY, variables.id] });
        },
    });

    return {
        update: mutation.mutateAsync,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}

/**
 * Hook to delete a post
 */
export function useDeletePost() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (id: string) => postsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [POSTS_QUERY_KEY] });
        },
    });

    return {
        deletePost: mutation.mutateAsync,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}

// ============================================
// Comments Hooks
// ============================================

/**
 * Hook to create a comment
 */
export function useCreateComment() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({ postId, data }: { postId: string; data: CreateCommentDto }) =>
            postsApi.createComment(postId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY, variables.postId] });
        },
    });

    return {
        createComment: mutation.mutateAsync,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}

/**
 * Hook to update a comment
 */
export function useUpdateComment() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({
            postId,
            commentId,
            data,
        }: {
            postId: string;
            commentId: string;
            data: UpdateCommentDto;
        }) => postsApi.updateComment(postId, commentId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY, variables.postId] });
        },
    });

    return {
        updateComment: mutation.mutateAsync,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}

/**
 * Hook to delete a comment
 */
export function useDeleteComment() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({ postId, commentId }: { postId: string; commentId: string }) =>
            postsApi.deleteComment(postId, commentId),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY, variables.postId] });
        },
    });

    return {
        deleteComment: mutation.mutateAsync,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}
