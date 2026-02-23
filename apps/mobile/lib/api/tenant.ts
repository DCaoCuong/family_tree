import type { TenantDto } from '@repo/shared/types';
import apiClient from './client';
import * as SecureStore from 'expo-secure-store';

export const tenantApi = {
    /**
     * GET /api/tenants/my
     * Get all tenants the current user belongs to
     */
    async getMyTenants(): Promise<TenantDto[]> {
        const response = await apiClient.get<TenantDto[]>('/tenants/my');
        return response.data;
    },

    /**
     * GET /api/tenants/:slug
     * Get tenant details by slug
     */
    async findBySlug(slug: string): Promise<TenantDto> {
        const response = await apiClient.get<TenantDto>(`/tenants/${slug}`);
        return response.data;
    },

    /**
     * POST /api/tenants
     * Create a new tenant (family)
     */
    async create(data: { name: string; slug: string }): Promise<TenantDto> {
        const response = await apiClient.post<TenantDto>('/tenants', data);
        return response.data;
    },

    /**
     * Select a tenant and persist it to SecureStore.
     * Must be called before accessing any tenant-scoped endpoints.
     */
    async selectTenant(tenant: TenantDto): Promise<void> {
        await SecureStore.setItemAsync('tenant_id', tenant.id);
        await SecureStore.setItemAsync('tenant_slug', tenant.slug);
    },

    /**
     * Get the currently selected tenant slug from SecureStore.
     */
    async getCurrentTenantSlug(): Promise<string | null> {
        return SecureStore.getItemAsync('tenant_slug');
    },
};
