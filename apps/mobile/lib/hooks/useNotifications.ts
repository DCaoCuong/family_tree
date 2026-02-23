/**
 * React Query hooks for notification data fetching and mutations.
 *
 * These hooks complement the Zustand notification store:
 *  - The store manages device-level state (token, permission, badge count).
 *  - These hooks manage server-side state (notification list, read status, prefs).
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    notificationApi,
    type NotificationPreferences,
} from '@/lib/api/notification';
import { useNotificationStore } from '@/stores/notification.store';

// ============================================
// Query Keys
// ============================================

export const notificationQueryKeys = {
    all: ['notifications'] as const,
    list: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) =>
        ['notifications', 'list', params ?? {}] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
    preferences: ['notifications', 'preferences'] as const,
};

// ============================================
// Query Hooks
// ============================================

/**
 * Fetch a paginated list of notifications.
 */
export function useNotifications(params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
}) {
    return useQuery({
        queryKey: notificationQueryKeys.list(params),
        queryFn: () => notificationApi.getAll(params),
    });
}

/**
 * Fetch the unread notification count.
 * Automatically refreshes the Zustand store badge count on success.
 */
export function useUnreadNotificationCount() {
    const setStoreCount = useNotificationStore((s) => s.clearUnreadCount);

    return useQuery({
        queryKey: notificationQueryKeys.unreadCount,
        queryFn: async () => {
            const count = await notificationApi.getUnreadCount();
            // Keep the Zustand store in sync
            useNotificationStore.setState({ unreadCount: count });
            return count;
        },
        // Refresh every 60 seconds while the app is in the foreground
        refetchInterval: 60_000,
    });
}

/**
 * Fetch notification preferences.
 */
export function useNotificationPreferences() {
    return useQuery({
        queryKey: notificationQueryKeys.preferences,
        queryFn: () => notificationApi.getPreferences(),
    });
}

// ============================================
// Mutation Hooks
// ============================================

/**
 * Mark a single notification as read.
 */
export function useMarkNotificationAsRead() {
    const queryClient = useQueryClient();
    const refreshUnreadCount = useNotificationStore(
        (s) => s.refreshUnreadCount,
    );

    return useMutation({
        mutationFn: (notificationId: string) =>
            notificationApi.markAsRead(notificationId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: notificationQueryKeys.all,
            });
            refreshUnreadCount();
        },
    });
}

/**
 * Mark all notifications as read.
 */
export function useMarkAllNotificationsAsRead() {
    const queryClient = useQueryClient();
    const clearUnreadCount = useNotificationStore((s) => s.clearUnreadCount);

    return useMutation({
        mutationFn: () => notificationApi.markAllAsRead(),
        onSuccess: () => {
            clearUnreadCount();
            queryClient.invalidateQueries({
                queryKey: notificationQueryKeys.all,
            });
        },
    });
}

/**
 * Update notification preferences.
 */
export function useUpdateNotificationPreferences() {
    const queryClient = useQueryClient();
    const updateStorePreferences = useNotificationStore(
        (s) => s.updatePreferences,
    );

    return useMutation({
        mutationFn: async (changes: Partial<NotificationPreferences>) => {
            await updateStorePreferences(changes);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: notificationQueryKeys.preferences,
            });
        },
    });
}
