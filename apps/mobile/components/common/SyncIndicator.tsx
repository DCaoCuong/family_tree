/**
 * SyncIndicator — A compact status bar showing:
 *   • Online / Offline connectivity
 *   • Pending local changes count
 *   • Last sync timestamp
 *   • Manual sync button with animated spinner
 *
 * Designed to sit at the top of tab screens or in a header.
 */

import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSyncStore } from '@/stores/sync.store';
import { useNetworkStatus } from '@/lib/hooks/useNetworkStatus';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

// ============================================
// Colors
// ============================================

const COLORS = {
    online: '#10b981',      // green-500
    offline: '#ef4444',     // red-500
    syncing: '#3b82f6',     // blue-500
    warning: '#f59e0b',     // amber-500
    success: '#10b981',     // green-500
    textPrimary: '#1f2937', // gray-800
    textSecondary: '#6b7280', // gray-500
    bgOnline: '#ecfdf5',    // green-50
    bgOffline: '#fef2f2',   // red-50
    bgSyncing: '#eff6ff',   // blue-50
    bgSuccess: '#ecfdf5',   // green-50
    bgError: '#fef2f2',     // red-50
};

// ============================================
// Component
// ============================================

export function SyncIndicator() {
    // ---- Store ----
    const {
        status,
        isOnline,
        isSyncing,
        lastSyncAt,
        pendingChanges,
        triggerSync,
        setOnline,
        refreshPendingCount,
        loadLastSyncTimestamp,
    } = useSyncStore();

    // ---- Network status ----
    const { isConnected } = useNetworkStatus();

    // Keep sync store in sync with network status
    useEffect(() => {
        setOnline(isConnected);
    }, [isConnected, setOnline]);

    // Load initial state
    useEffect(() => {
        loadLastSyncTimestamp();
        refreshPendingCount();
    }, [loadLastSyncTimestamp, refreshPendingCount]);

    // ---- Animated spinner ----
    const spinAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isSyncing) {
            Animated.loop(
                Animated.timing(spinAnim, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
            ).start();
        } else {
            spinAnim.setValue(0);
        }
    }, [isSyncing, spinAnim]);

    const spinInterpolation = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    // ---- Computed values ----
    const statusIcon = getStatusIcon(status, isOnline);
    const statusColor = getStatusColor(status, isOnline);
    const statusBg = getStatusBg(status, isOnline);
    const statusLabel = getStatusLabel(status, isOnline, pendingChanges);
    const lastSyncLabel = lastSyncAt
        ? `Đồng bộ ${formatDistanceToNow(new Date(lastSyncAt), {
            addSuffix: true,
            locale: vi,
        })}`
        : 'Chưa đồng bộ';

    return (
        <View style={[styles.container, { backgroundColor: statusBg }]}>
            {/* Status icon */}
            <View style={[styles.dot, { backgroundColor: statusColor }]} />

            {/* Status text block */}
            <View style={styles.textBlock}>
                <Text style={[styles.statusLabel, { color: statusColor }]}>
                    {statusLabel}
                </Text>
                <Text style={styles.lastSync}>{lastSyncLabel}</Text>
            </View>

            {/* Pending badge */}
            {pendingChanges > 0 && (
                <View style={styles.badge}>
                    <Ionicons name="cloud-upload-outline" size={12} color="#ffffff" />
                    <Text style={styles.badgeText}>{pendingChanges}</Text>
                </View>
            )}

            {/* Manual sync button */}
            {isOnline && (
                <TouchableOpacity
                    style={[
                        styles.syncButton,
                        isSyncing && styles.syncButtonDisabled,
                    ]}
                    onPress={() => triggerSync()}
                    disabled={isSyncing}
                    activeOpacity={0.7}
                >
                    <Animated.View style={{ transform: [{ rotate: spinInterpolation }] }}>
                        <Ionicons
                            name="sync"
                            size={18}
                            color={isSyncing ? COLORS.syncing : COLORS.textSecondary}
                        />
                    </Animated.View>
                </TouchableOpacity>
            )}
        </View>
    );
}

// ============================================
// Helpers
// ============================================

function getStatusIcon(status: string, isOnline: boolean): string {
    if (!isOnline) return 'cloud-offline';
    switch (status) {
        case 'syncing': return 'sync';
        case 'success': return 'cloud-done';
        case 'error': return 'warning';
        default: return 'cloud-done';
    }
}

function getStatusColor(status: string, isOnline: boolean): string {
    if (!isOnline) return COLORS.offline;
    switch (status) {
        case 'syncing': return COLORS.syncing;
        case 'success': return COLORS.success;
        case 'error': return COLORS.offline;
        default: return COLORS.online;
    }
}

function getStatusBg(status: string, isOnline: boolean): string {
    if (!isOnline) return COLORS.bgOffline;
    switch (status) {
        case 'syncing': return COLORS.bgSyncing;
        case 'success': return COLORS.bgSuccess;
        case 'error': return COLORS.bgError;
        default: return COLORS.bgOnline;
    }
}

function getStatusLabel(status: string, isOnline: boolean, pending: number): string {
    if (!isOnline) {
        return pending > 0
            ? `Ngoại tuyến • ${pending} thay đổi chờ`
            : 'Ngoại tuyến';
    }
    switch (status) {
        case 'syncing': return 'Đang đồng bộ…';
        case 'success': return 'Đồng bộ thành công';
        case 'error': return 'Lỗi đồng bộ';
        default:
            return pending > 0
                ? `Trực tuyến • ${pending} thay đổi chờ`
                : 'Trực tuyến';
    }
}

// ============================================
// Styles
// ============================================

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 10,
    },
    textBlock: {
        flex: 1,
    },
    statusLabel: {
        fontSize: 13,
        fontWeight: '600',
    },
    lastSync: {
        fontSize: 11,
        color: '#9ca3af',
        marginTop: 1,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#f59e0b',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        marginRight: 10,
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
    },
    syncButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    syncButtonDisabled: {
        opacity: 0.6,
    },
});
