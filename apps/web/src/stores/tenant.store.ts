import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TenantState {
    tenantId: string | null;
    tenantSlug: string | null;
    tenantName: string | null;
}

interface TenantActions {
    setTenant: (tenant: { id: string; slug: string; name: string }) => void;
    clearTenant: () => void;
}

type TenantStore = TenantState & TenantActions;

export const useTenantStore = create<TenantStore>()(
    persist(
        (set) => ({
            tenantId: null,
            tenantSlug: null,
            tenantName: null,

            setTenant: (tenant) =>
                set({
                    tenantId: tenant.id,
                    tenantSlug: tenant.slug,
                    tenantName: tenant.name,
                }),

            clearTenant: () =>
                set({
                    tenantId: null,
                    tenantSlug: null,
                    tenantName: null,
                }),
        }),
        {
            name: 'tenant-storage',
        }
    )
);
