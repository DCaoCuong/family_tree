/**
 * Push notification setup and lifecycle management.
 *
 * Responsibilities:
 *  1. Configure how incoming notifications are displayed (alert, sound, badge).
 *  2. Request notification permissions from the OS.
 *  3. Obtain an Expo Push Token and register it with the backend.
 *  4. Provide a React hook (`useNotificationObserver`) that listens for
 *     incoming notifications and notification-tap responses, enabling
 *     deep-link navigation and in-app UI updates.
 */
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { notificationApi } from '@/lib/api/notification';
import { useNotificationStore } from '@/stores/notification.store';

// ============================================
// Global notification handler configuration
// ============================================

/**
 * Tells the OS how to present a notification that arrives while the app
 * is in the foreground.
 */
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

// ============================================
// Android Notification Channel
// ============================================

/**
 * Android requires at least one notification channel to be configured.
 * We create a default "family-updates" channel with high importance so
 * notifications show as heads-up alerts.
 */
async function configurePlatformSettings(): Promise<void> {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('family-updates', {
            name: 'Cập nhật gia đình',
            description: 'Thông báo về thành viên mới, sự kiện, và bài viết',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#2563eb',
            sound: 'default',
        });
    }
}

// ============================================
// Push Token Registration
// ============================================

/**
 * Obtain an Expo Push Token.
 *
 * This function:
 * 1. Guards against running on an emulator/simulator (where push is unsupported).
 * 2. Checks (and optionally requests) notification permissions.
 * 3. Retrieves the Expo Push Token.
 * 4. Configures Android channels.
 *
 * @returns The push token string, or `null` if permissions were denied or
 *          the code is running outside a physical device.
 */
export async function registerForPushNotifications(): Promise<string | null> {
    // Push notifications only work on physical devices
    if (!Device.isDevice) {
        console.warn(
            '[Notifications] Push notifications are not supported on emulators/simulators.',
        );
        return null;
    }

    // Check existing permission status
    const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permission if not already granted
    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.warn('[Notifications] Permission not granted.');
        return null;
    }

    // Configure platform-specific settings (Android channel)
    await configurePlatformSettings();

    // Get the Expo Push Token
    const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.easConfig?.projectId;

    const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: projectId as string,
    });
    const token = tokenData.data;

    // Register device with the backend
    try {
        await notificationApi.registerDevice({
            token,
            platform: Platform.OS,
            deviceName: Device.deviceName ?? undefined,
        });
    } catch (error) {
        // Non-critical: the app works without backend registration,
        // but push notifications from the server won't reach this device.
        console.error(
            '[Notifications] Failed to register device with backend:',
            error,
        );
    }

    return token;
}

/**
 * Unregister the current device from push notifications.
 * Call this on logout so the user stops receiving push to this device.
 */
export async function unregisterPushNotifications(
    token: string | null,
): Promise<void> {
    if (!token) return;

    try {
        await notificationApi.unregisterDevice(token);
    } catch (error) {
        console.error(
            '[Notifications] Failed to unregister device:',
            error,
        );
    }
}

// ============================================
// Notification Navigation Mapping
// ============================================

/**
 * Given the notification payload `data`, navigate to the relevant screen.
 * Extend this map as new notification types are added on the backend.
 */
function navigateToNotification(data: Record<string, unknown>): void {
    const type = data.type as string | undefined;

    switch (type) {
        case 'new_member':
            if (data.memberId) {
                router.push(`/(tabs)/family-tree/${data.memberId}`);
            }
            break;

        case 'timeline_event':
            if (data.eventId) {
                router.push(`/(tabs)/timeline/${data.eventId}`);
            }
            break;

        case 'new_post':
            // Posts might not have a dedicated detail screen in the tab nav,
            // fall through gracefully
            if (data.postId) {
                router.push(`/(tabs)/timeline`);
            }
            break;

        case 'new_media':
        case 'new_album':
            if (data.albumId) {
                router.push(`/(tabs)/albums/${data.albumId}`);
            } else {
                router.push('/(tabs)/albums');
            }
            break;

        case 'tradition_reminder':
            router.push('/(tabs)/timeline');
            break;

        default:
            // Unknown type — just open the app to the default tab
            break;
    }
}

// ============================================
// React Hook: useNotificationObserver
// ============================================

/**
 * Hook that listens for:
 *  - **Foreground notifications** (displayed as banner, also updates store).
 *  - **Notification tap responses** (navigates to the relevant screen).
 *  - **App launch from a notification** (cold-start deep link).
 *
 * Should be called once in the root `_layout.tsx`.
 */
export function useNotificationObserver(): void {
    const incrementUnreadCount = useNotificationStore(
        (s: { incrementUnreadCount: () => void }) => s.incrementUnreadCount,
    );
    const notificationListener =
        useRef<Notifications.EventSubscription | null>(null);
    const responseListener =
        useRef<Notifications.EventSubscription | null>(null);

    useEffect(() => {
        // ---- Foreground notification received ----
        notificationListener.current =
            Notifications.addNotificationReceivedListener((notification) => {
                // Bump the local unread count for badge display
                incrementUnreadCount();

                // Log for debugging
                if (__DEV__) {
                    console.log(
                        '[Notifications] Received:',
                        notification.request.content.title,
                    );
                }
            });

        // ---- User tapped a notification ----
        responseListener.current =
            Notifications.addNotificationResponseReceivedListener(
                (response) => {
                    const data = response.notification.request.content
                        .data as Record<string, unknown>;

                    if (__DEV__) {
                        console.log(
                            '[Notifications] Tapped:',
                            JSON.stringify(data),
                        );
                    }

                    navigateToNotification(data);
                },
            );

        // ---- Cold-start: check if app was opened from a notification ----
        Notifications.getLastNotificationResponseAsync().then((response) => {
            if (response) {
                const data = response.notification.request.content
                    .data as Record<string, unknown>;
                navigateToNotification(data);
            }
        });

        return () => {
            if (notificationListener.current) {
                notificationListener.current.remove();
            }
            if (responseListener.current) {
                responseListener.current.remove();
            }
        };
    }, [incrementUnreadCount]);
}
