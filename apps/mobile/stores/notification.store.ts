/**
 * Notification Zustand store.
 *
 * Manages:
 *  - The Expo Push Token for the current device.
 *  - The unread notification count (used as a badge on the tab bar / bell icon).
 *  - Notification preferences (mirror of backend prefs).
 *  - Permission status from the OS.
 *
 * The store is hydrated during app startup from `_layout.tsx`.
 */
import { create } from 'zustand';
import {
    registerForPushNotifications,
    unregisterPushNotifications,
} from '@/lib/notifications/setup';
import {
    notificationApi,
    type NotificationPreferences,
} from '@/lib/api/notification';

// ============================================
// Store Interface
// ============================================

interface NotificationStore {
    /** The Expo Push Token, or null if unavailable */
    pushToken: string | null;
    /** Whether push permissions have been granted */
    permissionGranted: boolean;
    /** Number of unread notifications */
    unreadCount: number;
    /** User preferences for each notification category */
    preferences: NotificationPreferences | null;
    /** Whether the store is currently initialising */
    isInitializing: boolean;

    // ---- Actions ----

    /** Register for push notifications and obtain token */
    initialize: () => Promise<void>;
    /** Unregister the device (e.g. on logout) */
    teardown: () => Promise<void>;
    /** Fetch the latest unread count from the backend */
    refreshUnreadCount: () => Promise<void>;
    /** Locally increment the unread count (called when a notification arrives) */
    incrementUnreadCount: () => void;
    /** Reset unread count to zero (called when user views notification list) */
    clearUnreadCount: () => void;
    /** Load notification preferences from the backend */
    loadPreferences: () => Promise<void>;
    /** Update a subset of notification preferences */
    updatePreferences: (
        changes: Partial<NotificationPreferences>,
    ) => Promise<void>;
}

// ============================================
// Default preferences (all enabled)
// ============================================

const DEFAULT_PREFERENCES: NotificationPreferences = {
    newMember: true,
    timelineUpdate: true,
    traditionReminder: true,
    newPost: true,
    newMedia: true,
    newComment: true,
};

// ============================================
// Store Implementation
// ============================================

export const useNotificationStore = create<NotificationStore>((set, get) => ({
    pushToken: null,
    permissionGranted: false,
    unreadCount: 0,
    preferences: null,
    isInitializing: false,

    // ---- Initialise push notifications ----
    initialize: async () => {
        set({ isInitializing: true });
        try {
            const token = await registerForPushNotifications();
            set({
                pushToken: token,
                permissionGranted: token !== null,
            });

            // Fetch unread count & preferences in parallel
            if (token) {
                await Promise.allSettled([
                    get().refreshUnreadCount(),
                    get().loadPreferences(),
                ]);
            }
        } catch (error) {
            console.error(
                '[NotificationStore] Initialization failed:',
                error,
            );
        } finally {
            set({ isInitializing: false });
        }
    },

    // ---- Teardown (logout) ----
    teardown: async () => {
        const { pushToken } = get();
        await unregisterPushNotifications(pushToken);
        set({
            pushToken: null,
            permissionGranted: false,
            unreadCount: 0,
            preferences: null,
        });
    },

    // ---- Unread count management ----
    refreshUnreadCount: async () => {
        try {
            const count = await notificationApi.getUnreadCount();
            set({ unreadCount: count });
        } catch (error) {
            // Silently fail — badge count is not critical
            console.warn(
                '[NotificationStore] Failed to fetch unread count:',
                error,
            );
        }
    },

    incrementUnreadCount: () => {
        set((state) => ({ unreadCount: state.unreadCount + 1 }));
    },

    clearUnreadCount: () => {
        set({ unreadCount: 0 });
    },

    // ---- Preferences ----
    loadPreferences: async () => {
        try {
            const prefs = await notificationApi.getPreferences();
            set({ preferences: prefs });
        } catch (error) {
            // Fall back to defaults
            set({ preferences: DEFAULT_PREFERENCES });
        }
    },

    updatePreferences: async (changes) => {
        // Optimistically update local state
        const previousPrefs = get().preferences ?? DEFAULT_PREFERENCES;
        const optimisticPrefs = { ...previousPrefs, ...changes };
        set({ preferences: optimisticPrefs });

        try {
            const updatedPrefs =
                await notificationApi.updatePreferences(changes);
            set({ preferences: updatedPrefs });
        } catch (error) {
            // Roll back on failure
            set({ preferences: previousPrefs });
            throw error;
        }
    },
}));
