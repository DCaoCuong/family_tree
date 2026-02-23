import { Slot } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationStore } from '@/stores/notification.store';
import { useSyncStore } from '@/stores/sync.store';
import { useNotificationObserver } from '@/lib/notifications/setup';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 1000 * 60 * 5, // 5 minutes
        },
    },
});

/**
 * Inner component that sets up notification listening once the user is
 * authenticated. Separated to keep hook rules clean.
 */
function NotificationSetup() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const initializeNotifications = useNotificationStore(
        (state) => state.initialize,
    );

    // Register for push when user becomes authenticated
    useEffect(() => {
        if (isAuthenticated) {
            initializeNotifications();
        }
    }, [isAuthenticated, initializeNotifications]);

    // Listen for foreground notifications and tap-to-navigate
    useNotificationObserver();

    return null;
}

/**
 * Inner component that sets up synchronization once the user is
 * authenticated.
 */
function SyncSetup() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const startAutoSync = useSyncStore((state) => state.startAutoSync);
    const stopAutoSync = useSyncStore((state) => state.stopAutoSync);
    const loadLastSyncTimestamp = useSyncStore((state) => state.loadLastSyncTimestamp);
    const refreshPendingCount = useSyncStore((state) => state.refreshPendingCount);

    useEffect(() => {
        if (isAuthenticated) {
            // Load initial state
            loadLastSyncTimestamp();
            refreshPendingCount();

            // Start periodic sync (every 5 minutes)
            startAutoSync(5 * 60 * 1000);

            return () => stopAutoSync();
        }
    }, [isAuthenticated, startAutoSync, stopAutoSync, loadLastSyncTimestamp, refreshPendingCount]);

    return null;
}

export default function RootLayout() {
    const loadUser = useAuthStore((state) => state.loadUser);

    useEffect(() => {
        loadUser();
    }, []);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <QueryClientProvider client={queryClient}>
                <NotificationSetup />
                <SyncSetup />
                <Slot />
            </QueryClientProvider>
        </GestureHandlerRootView>
    );
}
