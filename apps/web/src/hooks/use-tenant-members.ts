/**
 * Hook for managing tenant members
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantsApi, type TenantMember } from '@/lib/api/tenants';

export function useTenantMembers(tenantSlug: string) {
    const queryClient = useQueryClient();

    const membersQuery = useQuery({
        queryKey: ['tenant-members', tenantSlug],
        queryFn: () => tenantsApi.getMembers(tenantSlug),
    });

    const addMemberMutation = useMutation({
        mutationFn: (data: { email: string; role?: string }) =>
            tenantsApi.addMember(tenantSlug, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant-members', tenantSlug] });
        },
    });

    const updateMemberMutation = useMutation({
        mutationFn: ({ userId, role }: { userId: string; role: string }) =>
            tenantsApi.updateMember(tenantSlug, userId, { role }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant-members', tenantSlug] });
        },
    });

    const removeMemberMutation = useMutation({
        mutationFn: (userId: string) =>
            tenantsApi.removeMember(tenantSlug, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant-members', tenantSlug] });
        },
    });

    return {
        members: membersQuery.data || [],
        isLoading: membersQuery.isLoading,
        error: membersQuery.error,
        addMember: addMemberMutation.mutateAsync,
        updateMember: updateMemberMutation.mutateAsync,
        removeMember: removeMemberMutation.mutateAsync,
        isAdding: addMemberMutation.isPending,
        isUpdating: updateMemberMutation.isPending,
        isRemoving: removeMemberMutation.isPending,
    };
}
