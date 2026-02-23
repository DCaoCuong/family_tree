import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationStore } from '@/stores/notification.store';

interface MenuRowProps {
    icon: string;
    label: string;
    onPress: () => void;
    badge?: number;
    color?: string;
    showChevron?: boolean;
}

function MenuRow({
    icon,
    label,
    onPress,
    badge,
    color = '#374151',
    showChevron = true,
}: MenuRowProps) {
    return (
        <TouchableOpacity style={styles.menuRow} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.menuRowLeft}>
                <Ionicons name={icon as any} size={22} color={color} />
                <Text style={[styles.menuRowLabel, { color }]}>{label}</Text>
            </View>
            <View style={styles.menuRowRight}>
                {badge !== undefined && badge > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                            {badge > 99 ? '99+' : badge}
                        </Text>
                    </View>
                )}
                {showChevron && (
                    <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
                )}
            </View>
        </TouchableOpacity>
    );
}

export default function ProfileScreen() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const unreadCount = useNotificationStore((state) => state.unreadCount);

    const handleLogout = async () => {
        await logout();
        router.replace('/(auth)/login');
    };

    return (
        <ScrollView style={styles.container}>
            {/* ---- User Info Header ---- */}
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Ionicons name="person-circle" size={72} color="#2563eb" />
                </View>
                <Text style={styles.userName}>
                    {user?.email ?? 'Người dùng'}
                </Text>
                <Text style={styles.userRole}>Thành viên gia đình</Text>
            </View>

            {/* ---- Notification Section ---- */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Thông báo</Text>

                <MenuRow
                    icon="notifications"
                    label="Thông báo"
                    badge={unreadCount}
                    onPress={() => router.push('/notifications')}
                />
                <MenuRow
                    icon="settings"
                    label="Cài đặt thông báo"
                    onPress={() => router.push('/notification-settings')}
                />
            </View>

            {/* ---- Offline & Sync Section ---- */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Ngoại tuyến & Đồng bộ</Text>

                <MenuRow
                    icon="cloud-done"
                    label="Trạng thái đồng bộ"
                    onPress={() => router.push('/profile/sync')}
                />
            </View>

            {/* ---- Account Section ---- */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tài khoản</Text>

                <MenuRow
                    icon="log-out"
                    label="Đăng xuất"
                    color="#ef4444"
                    showChevron={false}
                    onPress={handleLogout}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },

    // ---- Header ----
    header: {
        alignItems: 'center',
        paddingVertical: 32,
        paddingHorizontal: 24,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    avatarContainer: {
        marginBottom: 12,
    },
    userName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1f2937',
    },
    userRole: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 4,
    },

    // ---- Section ----
    section: {
        marginTop: 16,
        backgroundColor: '#ffffff',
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
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 6,
    },

    // ---- Menu Row ----
    menuRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    menuRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    menuRowLabel: {
        fontSize: 16,
        fontWeight: '500',
    },
    menuRowRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    badge: {
        backgroundColor: '#ef4444',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
    },
});
