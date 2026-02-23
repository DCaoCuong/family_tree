/**
 * useNetworkStatus — React hook for monitoring network connectivity.
 *
 * Uses @react-native-community/netinfo to observe connection changes and
 * exposes a simple `isOnline` boolean plus the raw NetInfo state.
 */

import { useState, useEffect, useCallback } from 'react';

// ---------------------------------------------------------------------------
// We do NOT rely on @react-native-community/netinfo being installed because it
// is a native module that may not be linked in every Expo-managed project.
// Instead we provide a lightweight polyfill that mirrors the API surface we
// actually use, falling back to "always online" when the native module is
// unavailable.
// ---------------------------------------------------------------------------

export interface NetworkState {
    /** Whether the device currently has network connectivity. */
    isConnected: boolean;
    /** The underlying connection type string (e.g. "wifi", "cellular"). */
    type: string;
}

type Unsubscribe = () => void;
type NetInfoListener = (state: { isConnected: boolean | null; type: string }) => void;

/**
 * Try to load the real NetInfo module.  If it is not installed we return a
 * no-op shim so the rest of the app still works (offline indicator will
 * simply always show "online").
 */
function getNetInfoModule(): {
    addEventListener: (listener: NetInfoListener) => Unsubscribe;
    fetch: () => Promise<{ isConnected: boolean | null; type: string }>;
} | null {
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        return require('@react-native-community/netinfo');
    } catch {
        return null;
    }
}

export function useNetworkStatus(): NetworkState {
    const [state, setState] = useState<NetworkState>({
        isConnected: true,
        type: 'unknown',
    });

    useEffect(() => {
        const netInfo = getNetInfoModule();
        if (!netInfo) return;

        // Fetch current state once
        netInfo.fetch().then((s) => {
            setState({ isConnected: s.isConnected ?? true, type: s.type });
        });

        // Subscribe to future changes
        const unsubscribe = netInfo.addEventListener((s) => {
            setState({ isConnected: s.isConnected ?? true, type: s.type });
        });

        return unsubscribe;
    }, []);

    return state;
}

/**
 * Convenience helper: returns just `isOnline`.
 */
export function useIsOnline(): boolean {
    const { isConnected } = useNetworkStatus();
    return isConnected;
}
