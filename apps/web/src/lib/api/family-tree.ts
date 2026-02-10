/**
 * Family Tree API Client
 * Type-safe API calls for family tree operations
 */

import { apiClient } from './client';
import type { FamilyMemberDto, CreateMemberDto, UpdateMemberDto, ApiResponse, PaginationMeta } from '@repo/shared/types';

// ============================================
// Request/Response Types
// ============================================

export interface QueryFamilyMembersParams {
    page?: number;
    limit?: number;
    search?: string;
    branchId?: string;
    generation?: number;
}

export interface PaginatedFamilyMembers {
    data: FamilyMemberDto[];
    meta: PaginationMeta;
}

export interface TreeNode extends FamilyMemberDto {
    children?: TreeNode[];
    spouses?: FamilyMemberDto[];
    level?: number;
}

export interface TreeData {
    root: TreeNode;
    totalMembers: number;
    maxGeneration: number;
}

// ============================================
// API Client
// ============================================

export const familyTreeApi = {
    /**
     * Get all family members (paginated)
     */
    getAll: async (params: QueryFamilyMembersParams = {}): Promise<PaginatedFamilyMembers> => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.search) queryParams.append('search', params.search);
        if (params.branchId) queryParams.append('branchId', params.branchId);
        if (params.generation !== undefined) queryParams.append('generation', params.generation.toString());

        const query = queryParams.toString();
        return apiClient<PaginatedFamilyMembers>(
            `/family-members${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get family tree structure
     */
    getTree: async (rootId?: string, maxGenerations: number = 5): Promise<TreeData> => {
        const params = new URLSearchParams();
        if (rootId) params.append('rootId', rootId);
        params.append('maxGenerations', maxGenerations.toString());

        return apiClient<TreeData>(`/family-members/tree?${params.toString()}`);
    },

    /**
     * Get a single family member by ID
     */
    getOne: async (id: string): Promise<FamilyMemberDto> => {
        return apiClient<FamilyMemberDto>(`/family-members/${id}`);
    },

    /**
     * Create a new family member
     */
    create: async (data: CreateMemberDto): Promise<FamilyMemberDto> => {
        return apiClient<FamilyMemberDto>('/family-members', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Update an existing family member
     */
    update: async (id: string, data: Partial<CreateMemberDto>): Promise<FamilyMemberDto> => {
        return apiClient<FamilyMemberDto>(`/family-members/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete a family member
     */
    delete: async (id: string): Promise<void> => {
        return apiClient<void>(`/family-members/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Get ancestors of a member
     */
    getAncestors: async (id: string): Promise<FamilyMemberDto[]> => {
        return apiClient<FamilyMemberDto[]>(`/family-members/${id}/ancestors`);
    },

    /**
     * Get descendants of a member
     */
    getDescendants: async (id: string): Promise<FamilyMemberDto[]> => {
        return apiClient<FamilyMemberDto[]>(`/family-members/${id}/descendants`);
    },

    /**
     * Get children of a member
     */
    getChildren: async (id: string): Promise<FamilyMemberDto[]> => {
        return apiClient<FamilyMemberDto[]>(`/family-members/${id}/children`);
    },

    /**
     * Get siblings of a member
     */
    getSiblings: async (id: string): Promise<FamilyMemberDto[]> => {
        return apiClient<FamilyMemberDto[]>(`/family-members/${id}/siblings`);
    },
};
