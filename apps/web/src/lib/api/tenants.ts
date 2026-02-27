/**
 * Tenants API
 */

import { api } from './client';

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    plan: 'FREE' | 'PREMIUM' | 'ENTERPRISE';
}

export interface TenantMember {
    id: string;
    role: 'OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'GUEST';
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
        avatar?: string;
    };
}

export const tenantsApi = {
    // Get current user's tenants
    getMyTenants: () =>
        api.get<any[]>('/tenants/my'),

    // Get tenant by slug
    getBySlug: (slug: string) =>
        api.get<Tenant>(`/tenants/${slug}`),

    // Get tenant members
    getMembers: (tenantSlug: string) =>
        api.get<TenantMember[]>(`/tenants/${tenantSlug}/members`),

    // Add member
    addMember: (tenantSlug: string, data: { email: string; role?: string }) =>
        api.post(`/tenants/${tenantSlug}/members`, data),

    // Update member role
    updateMember: (tenantSlug: string, userId: string, data: { role: string }) =>
        api.patch(`/tenants/${tenantSlug}/members/${userId}`, data),

    // Remove member
    removeMember: (tenantSlug: string, userId: string) =>
        api.delete(`/tenants/${tenantSlug}/members/${userId}`),
};
