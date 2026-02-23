/**
 * useSync — React hook for triggering and observing sync state.
 *
 * Provides: isSyncing, lastSyncAt, error, triggerSync()
 */

import { useState, useCallback, useEffect } from 'react';
import { syncEngine, type SyncResult } from '@/lib/sync/engine';

export interface UseSyncReturn {
    /** Whether a sync is currently in progress */
    isSyncing: boolean;
    /** Timestamp of the last successful sync (epoch ms), or null if never synced */
    lastSyncAt: number | null;
    /** Last sync result (includes pulled/pushed counts and errors) */
    lastResult: SyncResult | null;
    /** Trigger a manual sync */
    triggerSync: () => Promise<SyncResult>;
}

export function useSync(): UseSyncReturn {
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
    const [lastResult, setLastResult] = useState<SyncResult | null>(null);

    // Load last sync timestamp on mount
    useEffect(() => {
        syncEngine.getLastSyncTimestamp().then(setLastSyncAt);
    }, []);

    const triggerSync = useCallback(async (): Promise<SyncResult> => {
        setIsSyncing(true);
        try {
            const result = await syncEngine.sync();
            setLastResult(result);

            // Update last sync timestamp
            const ts = await syncEngine.getLastSyncTimestamp();
            setLastSyncAt(ts);

            return result;
        } finally {
            setIsSyncing(false);
        }
    }, []);

    return { isSyncing, lastSyncAt, lastResult, triggerSync };
}
