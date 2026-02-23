import type {
    FamilyMemberDto,
    CreateMemberDto,
    UpdateMemberDto,
    ApiResponse,
    PaginationMeta,
} from '@repo/shared/types';
import apiClient, { getTenantSlug } from './client';

export interface FamilyMemberListResponse {
    data: FamilyMemberDto[];
    meta: PaginationMeta;
}

export interface TreeNode {
    member: FamilyMemberDto;
    children: TreeNode[];
}

export const familyMemberApi = {
    /**
     * GET /api/:tenantSlug/family-members
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
        search?: string;
        gender?: string;
        branchId?: string;
        generation?: number;
    }): Promise<FamilyMemberListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<FamilyMemberListResponse>(
            `/${slug}/family-members`,
            { params }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/family-members/tree
     */
    async getTree(rootId?: string, maxGenerations?: number): Promise<TreeNode[]> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<TreeNode[]>(
            `/${slug}/family-members/tree`,
            { params: { rootId, maxGenerations } }
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/family-members/:id
     */
    async getById(id: string): Promise<FamilyMemberDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<FamilyMemberDto>(
            `/${slug}/family-members/${id}`
        );
        return response.data;
    },

    /**
     * POST /api/:tenantSlug/family-members
     */
    async create(data: CreateMemberDto): Promise<FamilyMemberDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.post<FamilyMemberDto>(
            `/${slug}/family-members`,
            data
        );
        return response.data;
    },

    /**
     * PATCH /api/:tenantSlug/family-members/:id
     */
    async update(id: string, data: Partial<CreateMemberDto>): Promise<FamilyMemberDto> {
        const slug = await getTenantSlug();
        const response = await apiClient.patch<FamilyMemberDto>(
            `/${slug}/family-members/${id}`,
            data
        );
        return response.data;
    },

    /**
     * DELETE /api/:tenantSlug/family-members/:id
     */
    async remove(id: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/family-members/${id}`);
    },

    /**
     * GET /api/:tenantSlug/family-members/:id/ancestors
     */
    async getAncestors(id: string): Promise<FamilyMemberDto[]> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<FamilyMemberDto[]>(
            `/${slug}/family-members/${id}/ancestors`
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/family-members/:id/descendants
     */
    async getDescendants(id: string): Promise<FamilyMemberDto[]> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<FamilyMemberDto[]>(
            `/${slug}/family-members/${id}/descendants`
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/family-members/:id/children
     */
    async getChildren(id: string): Promise<FamilyMemberDto[]> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<FamilyMemberDto[]>(
            `/${slug}/family-members/${id}/children`
        );
        return response.data;
    },

    /**
     * GET /api/:tenantSlug/family-members/:id/siblings
     */
    async getSiblings(id: string): Promise<FamilyMemberDto[]> {
        const slug = await getTenantSlug();
        const response = await apiClient.get<FamilyMemberDto[]>(
            `/${slug}/family-members/${id}/siblings`
        );
        return response.data;
    },
};
