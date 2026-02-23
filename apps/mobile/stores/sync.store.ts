/**
 * Sync Store — Zustand store for centralized sync state management.
 *
 * Tracks: online/offline, syncing in progress, last sync time, pending changes
 * count, sync errors, and auto-sync scheduling.
 */

import { create } from 'zustand';
import { syncEngine, type SyncResult, type SyncError } from '@/lib/sync/engine';
import { database } from '@/lib/db';
import { Q } from '@nozbe/watermelondb';

// ============================================
// Types
// ============================================

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error' | 'offline';

export interface SyncStore {
    // ---- State ----
    /** Current sync status */
    status: SyncStatus;
    /** Whether the device is online */
    isOnline: boolean;
    /** Whether a sync is currently in progress */
    isSyncing: boolean;
    /** Timestamp (epoch ms) of the last successful sync */
    lastSyncAt: number | null;
    /** Number of locally-modified records awaiting push */
    pendingChanges: number;
    /** Errors from the most recent sync attempt */
    errors: SyncError[];
    /** Last sync result */
    lastResult: SyncResult | null;
    /** Auto sync interval id */
    autoSyncIntervalId: ReturnType<typeof setInterval> | null;

    // ---- Actions ----
    /** Set online/offline status */
    setOnline: (isOnline: boolean) => void;
    /** Trigger a manual sync */
    triggerSync: () => Promise<SyncResult | null>;
    /** Refresh the count of pending offline changes */
    refreshPendingCount: () => Promise<void>;
    /** Load the last sync timestamp from SecureStore */
    loadLastSyncTimestamp: () => Promise<void>;
    /** Start automatic periodic sync (every N ms, default 5 min) */
    startAutoSync: (intervalMs?: number) => void;
    /** Stop automatic periodic sync */
    stopAutoSync: () => void;
    /** Clear all errors */
    clearErrors: () => void;
}

// ============================================
// Store
// ============================================

export const useSyncStore = create<SyncStore>((set, get) => ({
    // ---- Initial state ----
    status: 'idle',
    isOnline: true,
    isSyncing: false,
    lastSyncAt: null,
    pendingChanges: 0,
    errors: [],
    lastResult: null,
    autoSyncIntervalId: null,

    // ---- Actions ----

    setOnline: (isOnline: boolean) => {
        set({
            isOnline,
            status: isOnline ? (get().isSyncing ? 'syncing' : 'idle') : 'offline',
        });

        // When coming back online, trigger a sync automatically
        if (isOnline && !get().isSyncing) {
            get().triggerSync();
        }
    },

    triggerSync: async () => {
        const { isOnline, isSyncing } = get();

        // Cannot sync while offline or already syncing
        if (!isOnline || isSyncing) return null;

        set({ isSyncing: true, status: 'syncing', errors: [] });

        try {
            const result = await syncEngine.sync();
            const ts = await syncEngine.getLastSyncTimestamp();

            set({
                isSyncing: false,
                status: result.errors.length > 0 ? 'error' : 'success',
                lastSyncAt: ts,
                lastResult: result,
                errors: result.errors,
            });

            // Refresh pending count after sync
            get().refreshPendingCount();

            // Reset status to idle after a short delay
            setTimeout(() => {
                const current = get();
                if (current.status === 'success') {
                    set({ status: 'idle' });
                }
            }, 3000);

            return result;
        } catch (err) {
            const error: SyncError = {
                table: '*',
                remoteId: '*',
                operation: 'pull',
                message: err instanceof Error ? err.message : String(err),
            };
            set({
                isSyncing: false,
                status: 'error',
                errors: [error],
                lastResult: { pulled: 0, pushed: 0, errors: [error] },
            });
            return null;
        }
    },

    refreshPendingCount: async () => {
        try {
            const threshold = Date.now() - 60_000;
            let count = 0;

            const tables = ['family_members', 'timeline_events', 'traditions', 'albums', 'media', 'posts'];
            for (const table of tables) {
                try {
                    const collection = database.get(table);
                    const records = await collection
                        .query(Q.where('synced_at', Q.lt(threshold)))
                        .fetchCount();
                    count += records;
                } catch {
                    // Table may not exist or be empty — skip
                }
            }

            set({ pendingChanges: count });
        } catch {
            // Silently ignore errors when counting pending changes
        }
    },

    loadLastSyncTimestamp: async () => {
        const ts = await syncEngine.getLastSyncTimestamp();
        set({ lastSyncAt: ts });
    },

    startAutoSync: (intervalMs = 5 * 60 * 1000) => {
        const existing = get().autoSyncIntervalId;
        if (existing) clearInterval(existing);

        const id = setInterval(() => {
            const { isOnline, isSyncing } = get();
            if (isOnline && !isSyncing) {
                get().triggerSync();
            }
        }, intervalMs);

        set({ autoSyncIntervalId: id });
    },

    stopAutoSync: () => {
        const id = get().autoSyncIntervalId;
        if (id) clearInterval(id);
        set({ autoSyncIntervalId: null });
    },

    clearErrors: () => {
        set({ errors: [], status: get().isSyncing ? 'syncing' : 'idle' });
    },
}));
