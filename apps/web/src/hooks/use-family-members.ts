/**
 * React Query Hooks for Family Tree
 * Handles data fetching, caching, and mutations
 */

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { familyTreeApi, type QueryFamilyMembersParams } from '@/lib/api/family-tree';
import type { FamilyMemberDto, CreateMemberDto } from '@repo/shared/types';

// ============================================
// Query Keys
// ============================================

export const familyTreeKeys = {
    all: ['family-tree'] as const,
    lists: () => [...familyTreeKeys.all, 'list'] as const,
    list: (params: QueryFamilyMembersParams) => [...familyTreeKeys.lists(), params] as const,
    tree: (rootId?: string, maxGen?: number) => [...familyTreeKeys.all, 'tree', rootId, maxGen] as const,
    details: () => [...familyTreeKeys.all, 'detail'] as const,
    detail: (id: string) => [...familyTreeKeys.details(), id] as const,
    ancestors: (id: string) => [...familyTreeKeys.all, 'ancestors', id] as const,
    descendants: (id: string) => [...familyTreeKeys.all, 'descendants', id] as const,
    children: (id: string) => [...familyTreeKeys.all, 'children', id] as const,
    siblings: (id: string) => [...familyTreeKeys.all, 'siblings', id] as const,
};

// ============================================
// Query Hooks
// ============================================

/**
 * Get paginated list of family members
 */
export function useFamilyMembers(params: QueryFamilyMembersParams = {}) {
    return useQuery({
        queryKey: familyTreeKeys.list(params),
        queryFn: () => familyTreeApi.getAll(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}

/**
 * Get family tree structure
 */
export function useFamilyTree(rootId?: string, maxGenerations: number = 5) {
    return useQuery({
        queryKey: familyTreeKeys.tree(rootId, maxGenerations),
        queryFn: () => familyTreeApi.getTree(rootId, maxGenerations),
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
}

/**
 * Get a single family member
 */
export function useFamilyMember(id: string, enabled: boolean = true) {
    return useQuery({
        queryKey: familyTreeKeys.detail(id),
        queryFn: () => familyTreeApi.getOne(id),
        enabled: enabled && !!id,
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Get ancestors of a member
 */
export function useAncestors(id: string, enabled: boolean = true) {
    return useQuery({
        queryKey: familyTreeKeys.ancestors(id),
        queryFn: () => familyTreeApi.getAncestors(id),
        enabled: enabled && !!id,
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Get descendants of a member
 */
export function useDescendants(id: string, enabled: boolean = true) {
    return useQuery({
        queryKey: familyTreeKeys.descendants(id),
        queryFn: () => familyTreeApi.getDescendants(id),
        enabled: enabled && !!id,
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Get children of a member
 */
export function useChildren(id: string, enabled: boolean = true) {
    return useQuery({
        queryKey: familyTreeKeys.children(id),
        queryFn: () => familyTreeApi.getChildren(id),
        enabled: enabled && !!id,
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Get siblings of a member
 */
export function useSiblings(id: string, enabled: boolean = true) {
    return useQuery({
        queryKey: familyTreeKeys.siblings(id),
        queryFn: () => familyTreeApi.getSiblings(id),
        enabled: enabled && !!id,
        staleTime: 5 * 60 * 1000,
    });
}

// ============================================
// Mutation Hooks
// ============================================

/**
 * Create a new family member
 */
export function useCreateMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateMemberDto) => familyTreeApi.create(data),
        onSuccess: () => {
            // Invalidate all family tree queries
            queryClient.invalidateQueries({ queryKey: familyTreeKeys.all });
        },
    });
}

/**
 * Update an existing family member
 */
export function useUpdateMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreateMemberDto> }) =>
            familyTreeApi.update(id, data),
        onSuccess: (updatedMember) => {
            // Update cache for the specific member
            queryClient.setQueryData(
                familyTreeKeys.detail(updatedMember.id),
                updatedMember
            );
            // Invalidate tree and list queries
            queryClient.invalidateQueries({ queryKey: familyTreeKeys.tree() });
            queryClient.invalidateQueries({ queryKey: familyTreeKeys.lists() });
        },
    });
}

/**
 * Delete a family member
 */
export function useDeleteMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => familyTreeApi.delete(id),
        onSuccess: (_, deletedId) => {
            // Remove from cache
            queryClient.removeQueries({ queryKey: familyTreeKeys.detail(deletedId) });
            // Invalidate all family tree queries
            queryClient.invalidateQueries({ queryKey: familyTreeKeys.all });
        },
    });
}

// ============================================
// Utility Hooks
// ============================================

/**
 * Prefetch family member details on hover
 */
export function usePrefetchMember() {
    const queryClient = useQueryClient();

    return (id: string) => {
        queryClient.prefetchQuery({
            queryKey: familyTreeKeys.detail(id),
            queryFn: () => familyTreeApi.getOne(id),
            staleTime: 5 * 60 * 1000,
        });
    };
}

/**
 * Search family members with debouncing
 */
export function useSearchMembers(searchTerm: string, debounceMs: number = 300) {
    const [debouncedSearch, setDebouncedSearch] = React.useState(searchTerm);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [searchTerm, debounceMs]);

    return useFamilyMembers({ search: debouncedSearch, limit: 20 });
}
