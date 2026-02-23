/**
 * React Query hooks for all API clients.
 * Provides cached, deduplicated data fetching with automatic background refetching.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
    CreateMemberDto,
    FamilyMemberDto,
    TimelineEventDto,
    TraditionDto,
    AlbumDto,
    PostDto,
    TenantDto,
    EventType,
    TraditionCategory,
    Visibility,
} from '@repo/shared/types';

import { familyMemberApi } from '@/lib/api/family-member';
import { timelineApi } from '@/lib/api/timeline';
import { traditionsApi } from '@/lib/api/traditions';
import { mediaApi } from '@/lib/api/media';
import { albumsApi } from '@/lib/api/albums';
import { postsApi } from '@/lib/api/posts';
import { tenantApi } from '@/lib/api/tenant';

// ============================================
// Query Keys
// ============================================

export const queryKeys = {
    // Tenants
    myTenants: ['tenants', 'my'] as const,

    // Family Members
    familyMembers: (params?: Record<string, unknown>) =>
        ['family-members', params ?? {}] as const,
    familyMember: (id: string) => ['family-members', id] as const,
    familyTree: (rootId?: string, maxGen?: number) =>
        ['family-tree', rootId, maxGen] as const,
    ancestors: (id: string) => ['family-members', id, 'ancestors'] as const,
    descendants: (id: string) => ['family-members', id, 'descendants'] as const,
    children: (id: string) => ['family-members', id, 'children'] as const,
    siblings: (id: string) => ['family-members', id, 'siblings'] as const,

    // Timeline
    timeline: (params?: Record<string, unknown>) =>
        ['timeline', params ?? {}] as const,
    timelineEvent: (id: string) => ['timeline', id] as const,

    // Traditions
    traditions: (params?: Record<string, unknown>) =>
        ['traditions', params ?? {}] as const,
    tradition: (id: string) => ['traditions', id] as const,

    // Media & Albums
    media: (params?: Record<string, unknown>) =>
        ['media', params ?? {}] as const,
    albums: (params?: Record<string, unknown>) =>
        ['albums', params ?? {}] as const,
    album: (id: string) => ['albums', id] as const,

    // Posts
    posts: (params?: Record<string, unknown>) =>
        ['posts', params ?? {}] as const,
    post: (id: string) => ['posts', id] as const,
    comments: (postId: string) => ['posts', postId, 'comments'] as const,
};

// ============================================
// Tenant Hooks
// ============================================

export function useMyTenants() {
    return useQuery({
        queryKey: queryKeys.myTenants,
        queryFn: tenantApi.getMyTenants,
    });
}

// ============================================
// Family Member Hooks
// ============================================

export function useFamilyMembers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    gender?: string;
    branchId?: string;
    generation?: number;
}) {
    return useQuery({
        queryKey: queryKeys.familyMembers(params),
        queryFn: () => familyMemberApi.getAll(params),
    });
}

export function useFamilyMember(id: string) {
    return useQuery({
        queryKey: queryKeys.familyMember(id),
        queryFn: () => familyMemberApi.getById(id),
        enabled: !!id,
    });
}

export function useFamilyTree(rootId?: string, maxGenerations?: number) {
    return useQuery({
        queryKey: queryKeys.familyTree(rootId, maxGenerations),
        queryFn: () => familyMemberApi.getTree(rootId, maxGenerations),
    });
}

export function useAncestors(id: string) {
    return useQuery({
        queryKey: queryKeys.ancestors(id),
        queryFn: () => familyMemberApi.getAncestors(id),
        enabled: !!id,
    });
}

export function useDescendants(id: string) {
    return useQuery({
        queryKey: queryKeys.descendants(id),
        queryFn: () => familyMemberApi.getDescendants(id),
        enabled: !!id,
    });
}

export function useCreateMember() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateMemberDto) => familyMemberApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['family-members'] });
            queryClient.invalidateQueries({ queryKey: ['family-tree'] });
        },
    });
}

export function useUpdateMember() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreateMemberDto> }) =>
            familyMemberApi.update(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['family-members'] });
            queryClient.invalidateQueries({ queryKey: queryKeys.familyMember(id) });
            queryClient.invalidateQueries({ queryKey: ['family-tree'] });
        },
    });
}

export function useDeleteMember() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => familyMemberApi.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['family-members'] });
            queryClient.invalidateQueries({ queryKey: ['family-tree'] });
        },
    });
}

// ============================================
// Timeline Hooks
// ============================================

export function useTimeline(params?: {
    page?: number;
    limit?: number;
    eventType?: EventType;
    memberId?: string;
    startDate?: string;
    endDate?: string;
}) {
    return useQuery({
        queryKey: queryKeys.timeline(params),
        queryFn: () => timelineApi.getAll(params),
    });
}

export function useTimelineEvent(id: string) {
    return useQuery({
        queryKey: queryKeys.timelineEvent(id),
        queryFn: () => timelineApi.getById(id),
        enabled: !!id,
    });
}

export function useCreateTimelineEvent() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: Omit<TimelineEventDto, 'id' | 'memberName'>) =>
            timelineApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeline'] });
        },
    });
}

export function useUpdateTimelineEvent() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<TimelineEventDto> }) =>
            timelineApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeline'] });
        },
    });
}

export function useDeleteTimelineEvent() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => timelineApi.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeline'] });
        },
    });
}

// ============================================
// Traditions Hooks
// ============================================

export function useTraditions(params?: {
    page?: number;
    limit?: number;
    category?: TraditionCategory;
}) {
    return useQuery({
        queryKey: queryKeys.traditions(params),
        queryFn: () => traditionsApi.getAll(params),
    });
}

export function useTradition(id: string) {
    return useQuery({
        queryKey: queryKeys.tradition(id),
        queryFn: () => traditionsApi.getById(id),
        enabled: !!id,
    });
}

export function useCreateTradition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: Omit<TraditionDto, 'id'>) => traditionsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['traditions'] });
        },
    });
}

// ============================================
// Albums Hooks
// ============================================

export function useAlbums(params?: { page?: number; limit?: number }) {
    return useQuery({
        queryKey: queryKeys.albums(params),
        queryFn: () => albumsApi.getAll(params),
    });
}

export function useAlbum(id: string) {
    return useQuery({
        queryKey: queryKeys.album(id),
        queryFn: () => albumsApi.getById(id),
        enabled: !!id,
    });
}

export function useCreateAlbum() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: { title: string; description?: string; visibility?: Visibility }) =>
            albumsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['albums'] });
        },
    });
}

export function useUpdateAlbum() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<AlbumDto> }) =>
            albumsApi.update(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['albums'] });
            queryClient.invalidateQueries({ queryKey: queryKeys.album(id) });
        },
    });
}

export function useDeleteAlbum() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => albumsApi.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['albums'] });
        },
    });
}

// ============================================
// Media Hooks
// ============================================

export function useMedia(params?: { page?: number; limit?: number; mimeType?: string }) {
    return useQuery({
        queryKey: queryKeys.media(params),
        queryFn: () => mediaApi.getAll(params),
    });
}

export function useUploadMedia() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (formData: FormData) => mediaApi.upload(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['media'] });
            queryClient.invalidateQueries({ queryKey: ['albums'] });
        },
    });
}

export function useDeleteMedia() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => mediaApi.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['media'] });
            queryClient.invalidateQueries({ queryKey: ['albums'] });
        },
    });
}

// ============================================
// Posts Hooks
// ============================================

export function usePosts(params?: {
    page?: number;
    limit?: number;
    published?: boolean;
}) {
    return useQuery({
        queryKey: queryKeys.posts(params),
        queryFn: () => postsApi.getAll(params),
    });
}

export function usePost(id: string) {
    return useQuery({
        queryKey: queryKeys.post(id),
        queryFn: () => postsApi.getById(id),
        enabled: !!id,
    });
}

export function useComments(postId: string) {
    return useQuery({
        queryKey: queryKeys.comments(postId),
        queryFn: () => postsApi.getComments(postId),
        enabled: !!postId,
    });
}

export function useCreateComment() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ postId, content }: { postId: string; content: string }) =>
            postsApi.createComment(postId, { content }),
        onSuccess: (_, { postId }) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.comments(postId) });
        },
    });
}

export function useCreatePost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: {
            title: string;
            content: string;
            excerpt?: string;
            visibility?: Visibility;
            published?: boolean;
        }) => postsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] });
        },
    });
}
