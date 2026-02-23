import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSyncStore } from '@/stores/sync.store';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function SyncDetailScreen() {
    const {
        status,
        isOnline,
        isSyncing,
        lastSyncAt,
        pendingChanges,
        errors,
        lastResult,
        triggerSync,
        clearErrors,
    } = useSyncStore();

    const handleSync = async () => {
        if (!isOnline) {
            Alert.alert('Ngoại tuyến', 'Bạn cần kết nối mạng để đồng bộ dữ liệu.');
            return;
        }
        await triggerSync();
    };

    return (
        <View style={styles.container}>
            <Stack.Screen
                options={{
                    title: 'Trạng thái đồng bộ',
                    headerShown: true,
                }}
            />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* ---- Current Status Card ---- */}
                <View style={styles.card}>
                    <View style={styles.statusHeader}>
                        <View
                            style={[
                                styles.statusDot,
                                { backgroundColor: isOnline ? '#10b981' : '#ef4444' },
                            ]}
                        />
                        <Text style={styles.statusText}>
                            {isOnline ? 'Đang trực tuyến' : 'Đang ngoại tuyến'}
                        </Text>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{pendingChanges}</Text>
                            <Text style={styles.statLabel}>Thay đổi chờ</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>
                                {lastResult?.pulled ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>Vừa tải về</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>
                                {lastResult?.pushed ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>Vừa tải lên</Text>
                        </View>
                    </View>

                    <View style={styles.lastSyncRow}>
                        <Text style={styles.lastSyncLabel}>Đồng bộ lần cuối:</Text>
                        <Text style={styles.lastSyncValue}>
                            {lastSyncAt
                                ? format(new Date(lastSyncAt), 'HH:mm:ss, dd/MM/yyyy', {
                                    locale: vi,
                                })
                                : 'Chưa từng đồng bộ'}
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.syncButton,
                            (!isOnline || isSyncing) && styles.syncButtonDisabled,
                        ]}
                        onPress={handleSync}
                        disabled={!isOnline || isSyncing}
                    >
                        {isSyncing ? (
                            <ActivityIndicator color="#ffffff" size="small" />
                        ) : (
                            <>
                                <Ionicons name="sync" size={20} color="#ffffff" />
                                <Text style={styles.syncButtonText}>Đồng bộ ngay</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {/* ---- Errors Section ---- */}
                {errors.length > 0 && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Các mục lỗi ({errors.length})</Text>
                            <TouchableOpacity onPress={clearErrors}>
                                <Text style={styles.clearText}>Xóa lỗi</Text>
                            </TouchableOpacity>
                        </View>

                        {errors.map((err, index) => (
                            <View key={index} style={styles.errorItem}>
                                <Ionicons name="warning" size={20} color="#ef4444" />
                                <View style={styles.errorContent}>
                                    <Text style={styles.errorTable}>
                                        Bảng: {err.table} ({err.operation === 'pull' ? 'Tải về' : 'Tải lên'})
                                    </Text>
                                    <Text style={styles.errorMessage}>{err.message}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* ---- Info Section ---- */}
                <View style={styles.infoBox}>
                    <Ionicons name="information-circle-outline" size={20} color="#3b82f6" />
                    <Text style={styles.infoText}>
                        Ứng dụng của bạn hoạt động ngoại tuyến. Các thay đổi bạn thực hiện sẽ được lưu vào máy và tự động đồng bộ khi có kết nối mạng.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    scrollContent: {
        padding: 16,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    statusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#f3f4f6',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    statLabel: {
        fontSize: 11,
        color: '#6b7280',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#e5e7eb',
    },
    lastSyncRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    lastSyncLabel: {
        fontSize: 13,
        color: '#6b7280',
    },
    lastSyncValue: {
        fontSize: 13,
        fontWeight: '500',
        color: '#374151',
    },
    syncButton: {
        backgroundColor: '#2563eb',
        borderRadius: 8,
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    syncButtonDisabled: {
        backgroundColor: '#94a3b8',
    },
    syncButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#374151',
    },
    clearText: {
        fontSize: 13,
        color: '#2563eb',
    },
    errorItem: {
        backgroundColor: '#fff1f2',
        borderRadius: 8,
        padding: 12,
        flexDirection: 'row',
        gap: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#fecdd3',
    },
    errorContent: {
        flex: 1,
    },
    errorTable: {
        fontSize: 13,
        fontWeight: '600',
        color: '#991b1b',
    },
    errorMessage: {
        fontSize: 12,
        color: '#b91c1c',
        marginTop: 2,
    },
    infoBox: {
        backgroundColor: '#eff6ff',
        borderRadius: 8,
        padding: 16,
        flexDirection: 'row',
        gap: 12,
        borderWidth: 1,
        borderColor: '#dbeafe',
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
        color: '#1e40af',
    },
});
