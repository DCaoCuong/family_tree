/**
 * Notification Settings Screen.
 * Allows the user to manage their notification preferences (toggle each
 * category on/off) and view their push token status.
 */
import React, { useCallback } from 'react';
import {
    View,
    Text,
    Switch,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useNotificationStore } from '@/stores/notification.store';
import { useNotificationPreferences } from '@/lib/hooks/useNotifications';
import type { NotificationPreferences } from '@/lib/api/notification';

// ============================================
// Preference row definition
// ============================================

interface PreferenceRow {
    key: keyof NotificationPreferences;
    label: string;
    description: string;
    icon: string;
}

const PREFERENCE_ROWS: PreferenceRow[] = [
    {
        key: 'newMember',
        label: 'Thành viên mới',
        description: 'Thông báo khi có thành viên mới được thêm vào gia phả',
        icon: 'person-add',
    },
    {
        key: 'timelineUpdate',
        label: 'Sự kiện mới',
        description: 'Thông báo khi có sự kiện mới trên dòng thời gian',
        icon: 'time',
    },
    {
        key: 'traditionReminder',
        label: 'Nhắc nhở truyền thống',
        description: 'Nhắc nhở ngày giỗ, lễ, và phong tục gia đình sắp tới',
        icon: 'calendar',
    },
    {
        key: 'newPost',
        label: 'Bài viết mới',
        description: 'Thông báo khi có bài viết mới được đăng',
        icon: 'newspaper',
    },
    {
        key: 'newMedia',
        label: 'Hình ảnh mới',
        description: 'Thông báo khi có hình ảnh mới được tải lên album',
        icon: 'images',
    },
    {
        key: 'newComment',
        label: 'Bình luận mới',
        description: 'Thông báo khi có người bình luận bài viết của bạn',
        icon: 'chatbubble',
    },
];

// ============================================
// Component
// ============================================

export default function NotificationSettingsScreen() {
    const {
        permissionGranted,
        preferences,
        updatePreferences,
        initialize,
    } = useNotificationStore();

    const { isLoading: isLoadingPrefs } = useNotificationPreferences();

    const handleToggle = useCallback(
        async (key: keyof NotificationPreferences, value: boolean) => {
            try {
                await updatePreferences({ [key]: value });
            } catch {
                Alert.alert(
                    'Lỗi',
                    'Không thể cập nhật cài đặt thông báo. Vui lòng thử lại.',
                );
            }
        },
        [updatePreferences],
    );

    const handleRequestPermission = useCallback(async () => {
        await initialize();
    }, [initialize]);

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Cài đặt thông báo',
                    headerLeft: () => (
                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={styles.headerButton}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={24}
                                color="#1f2937"
                            />
                        </TouchableOpacity>
                    ),
                }}
            />

            <ScrollView style={styles.container}>
                {/* ---- Permission Banner ---- */}
                {!permissionGranted && (
                    <View style={styles.permissionBanner}>
                        <View style={styles.permissionBannerContent}>
                            <Ionicons
                                name="notifications-off"
                                size={28}
                                color="#f59e0b"
                            />
                            <View style={styles.permissionTextContainer}>
                                <Text style={styles.permissionTitle}>
                                    Thông báo đã bị tắt
                                </Text>
                                <Text style={styles.permissionDescription}>
                                    Bật thông báo để nhận cập nhật về gia đình
                                    của bạn.
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.permissionButton}
                            onPress={handleRequestPermission}
                        >
                            <Text style={styles.permissionButtonText}>
                                Bật thông báo
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* ---- Preference Toggles ---- */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Danh mục thông báo</Text>

                    {isLoadingPrefs ? (
                        <ActivityIndicator
                            size="small"
                            color="#2563eb"
                            style={styles.loader}
                        />
                    ) : (
                        PREFERENCE_ROWS.map((row) => (
                            <View key={row.key} style={styles.preferenceRow}>
                                <View style={styles.preferenceIconContainer}>
                                    <Ionicons
                                        name={row.icon as any}
                                        size={22}
                                        color="#2563eb"
                                    />
                                </View>

                                <View style={styles.preferenceTextContainer}>
                                    <Text style={styles.preferenceLabel}>
                                        {row.label}
                                    </Text>
                                    <Text
                                        style={styles.preferenceDescription}
                                    >
                                        {row.description}
                                    </Text>
                                </View>

                                <Switch
                                    value={preferences?.[row.key] ?? true}
                                    onValueChange={(value) =>
                                        handleToggle(row.key, value)
                                    }
                                    trackColor={{
                                        false: '#d1d5db',
                                        true: '#93c5fd',
                                    }}
                                    thumbColor={
                                        preferences?.[row.key]
                                            ? '#2563eb'
                                            : '#9ca3af'
                                    }
                                    disabled={!permissionGranted}
                                />
                            </View>
                        ))
                    )}
                </View>

                {/* ---- Info Section ---- */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Thông tin</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Trạng thái</Text>
                        <View style={styles.statusBadge}>
                            <View
                                style={[
                                    styles.statusDot,
                                    permissionGranted
                                        ? styles.statusDotActive
                                        : styles.statusDotInactive,
                                ]}
                            />
                            <Text
                                style={[
                                    styles.statusText,
                                    permissionGranted
                                        ? styles.statusTextActive
                                        : styles.statusTextInactive,
                                ]}
                            >
                                {permissionGranted ? 'Đã bật' : 'Đã tắt'}
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    );
}

// ============================================
// Styles
// ============================================

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    headerButton: {
        padding: 4,
    },

    // ---- Permission Banner ----
    permissionBanner: {
        backgroundColor: '#fffbeb',
        borderBottomWidth: 1,
        borderBottomColor: '#fde68a',
        padding: 16,
    },
    permissionBannerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    permissionTextContainer: {
        flex: 1,
    },
    permissionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#92400e',
    },
    permissionDescription: {
        fontSize: 13,
        color: '#a16207',
        marginTop: 2,
    },
    permissionButton: {
        backgroundColor: '#f59e0b',
        borderRadius: 8,
        paddingVertical: 10,
        marginTop: 12,
        alignItems: 'center',
    },
    permissionButtonText: {
        color: '#ffffff',
        fontWeight: '600',
        fontSize: 14,
    },

    // ---- Section ----
    section: {
        backgroundColor: '#ffffff',
        marginTop: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#e5e7eb',
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    loader: {
        marginVertical: 24,
    },

    // ---- Preference Row ----
    preferenceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
        gap: 12,
    },
    preferenceIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#eff6ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    preferenceTextContainer: {
        flex: 1,
    },
    preferenceLabel: {
        fontSize: 15,
        fontWeight: '500',
        color: '#1f2937',
    },
    preferenceDescription: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 2,
    },

    // ---- Info Row ----
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    infoLabel: {
        fontSize: 15,
        color: '#374151',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusDotActive: {
        backgroundColor: '#10b981',
    },
    statusDotInactive: {
        backgroundColor: '#ef4444',
    },
    statusText: {
        fontSize: 13,
        fontWeight: '500',
    },
    statusTextActive: {
        color: '#047857',
    },
    statusTextInactive: {
        color: '#dc2626',
    },
});
