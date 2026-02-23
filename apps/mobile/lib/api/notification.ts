/**
 * Notification API client.
 * Handles device registration, notification preferences, and notification history.
 */
import apiClient, { getTenantSlug } from './client';

// ============================================
// Types
// ============================================

export interface DeviceRegistrationDto {
    /** The Expo push token obtained from expo-notifications */
    token: string;
    /** Platform identifier — 'ios' | 'android' */
    platform: string;
    /** Optional device name for management UI (e.g. "iPhone 15 Pro") */
    deviceName?: string;
}

export interface NotificationPreferences {
    /** Receive notifications when a new member is added */
    newMember: boolean;
    /** Receive notifications when the timeline is updated */
    timelineUpdate: boolean;
    /** Receive notifications for upcoming traditions / anniversaries */
    traditionReminder: boolean;
    /** Receive notifications for new posts */
    newPost: boolean;
    /** Receive notifications for new media uploads */
    newMedia: boolean;
    /** Receive notifications for new comments on your posts */
    newComment: boolean;
}

export interface NotificationItem {
    id: string;
    title: string;
    body: string;
    type: string;
    data?: Record<string, unknown>;
    read: boolean;
    createdAt: string;
}

export interface NotificationListResponse {
    data: NotificationItem[];
    total: number;
    page: number;
    limit: number;
}

// ============================================
// API Methods
// ============================================

export const notificationApi = {
    /**
     * Register a device for push notifications.
     * Sends the Expo push token to the backend so it can target this device.
     */
    async registerDevice(data: DeviceRegistrationDto): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.post(`/${slug}/notifications/devices`, data);
    },

    /**
     * Unregister a device (e.g. on logout).
     * Removes the push token so the device no longer receives notifications.
     */
    async unregisterDevice(token: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.delete(`/${slug}/notifications/devices`, {
            data: { token },
        });
    },

    /**
     * Fetch the user's notification preferences.
     */
    async getPreferences(): Promise<NotificationPreferences> {
        const slug = await getTenantSlug();
        const response = await apiClient.get(`/${slug}/notifications/preferences`);
        return response.data;
    },

    /**
     * Update the user's notification preferences.
     */
    async updatePreferences(
        preferences: Partial<NotificationPreferences>,
    ): Promise<NotificationPreferences> {
        const slug = await getTenantSlug();
        const response = await apiClient.patch(
            `/${slug}/notifications/preferences`,
            preferences,
        );
        return response.data;
    },

    /**
     * Get notification history (paginated).
     */
    async getAll(params?: {
        page?: number;
        limit?: number;
        unreadOnly?: boolean;
    }): Promise<NotificationListResponse> {
        const slug = await getTenantSlug();
        const response = await apiClient.get(`/${slug}/notifications`, { params });
        return response.data;
    },

    /**
     * Mark a single notification as read.
     */
    async markAsRead(notificationId: string): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.patch(`/${slug}/notifications/${notificationId}/read`);
    },

    /**
     * Mark all notifications as read.
     */
    async markAllAsRead(): Promise<void> {
        const slug = await getTenantSlug();
        await apiClient.patch(`/${slug}/notifications/read-all`);
    },

    /**
     * Get the unread notification count — used for badge display.
     */
    async getUnreadCount(): Promise<number> {
        const slug = await getTenantSlug();
        const response = await apiClient.get(`/${slug}/notifications/unread-count`);
        return response.data.count;
    },
};
