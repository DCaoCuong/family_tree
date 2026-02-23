import { useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api/tenant';
import { useAuthStore } from '@/stores/auth.store';
import { router } from 'expo-router';
import type { TenantDto } from '@repo/shared/types';

// ─── Plan Badge Colors ──────────────────────────────────────
const PLAN_COLORS: Record<string, { bg: string; text: string }> = {
    FREE: { bg: '#e2e8f0', text: '#475569' },
    PREMIUM: { bg: '#fef3c7', text: '#92400e' },
    ENTERPRISE: { bg: '#ede9fe', text: '#5b21b6' },
};

// ─── Component ───────────────────────────────────────────────
export default function TenantSelectScreen() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    const {
        data: tenants,
        isLoading,
        isError,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['my-tenants'],
        queryFn: tenantApi.getMyTenants,
    });

    const selectTenant = useCallback(async (tenant: TenantDto) => {
        await tenantApi.selectTenant(tenant);
        router.replace('/(tabs)/family-tree');
    }, []);

    const handleLogout = useCallback(async () => {
        await logout();
        router.replace('/(auth)/login');
    }, [logout]);

    const renderTenantItem = useCallback(
        ({ item, index }: { item: TenantDto; index: number }) => {
            const planColor = PLAN_COLORS[item.plan] || PLAN_COLORS.FREE;

            return (
                <TouchableOpacity
                    style={[
                        styles.tenantCard,
                        index === 0 && styles.tenantCardFirst,
                    ]}
                    onPress={() => selectTenant(item)}
                    activeOpacity={0.7}
                >
                    {/* Family Icon */}
                    <View style={styles.tenantIcon}>
                        <Text style={styles.tenantIconText}>
                            {item.name.charAt(0).toUpperCase()}
                        </Text>
                    </View>

                    {/* Tenant Info */}
                    <View style={styles.tenantInfo}>
                        <Text style={styles.tenantName}>{item.name}</Text>
                        <Text style={styles.tenantSlug}>{item.slug}</Text>
                    </View>

                    {/* Plan Badge */}
                    <View
                        style={[
                            styles.planBadge,
                            { backgroundColor: planColor.bg },
                        ]}
                    >
                        <Text
                            style={[
                                styles.planBadgeText,
                                { color: planColor.text },
                            ]}
                        >
                            {item.plan}
                        </Text>
                    </View>

                    {/* Chevron */}
                    <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>
            );
        },
        [selectTenant]
    );

    const renderEmptyState = useCallback(() => {
        if (isLoading) return null;

        return (
            <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🏠</Text>
                <Text style={styles.emptyTitle}>Chưa có dòng họ nào</Text>
                <Text style={styles.emptySubtitle}>
                    Bạn chưa tham gia hoặc tạo dòng họ nào.{'\n'}
                    Hãy liên hệ quản trị viên hoặc tạo dòng họ mới.
                </Text>
            </View>
        );
    }, [isLoading]);

    const renderErrorState = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>⚠️</Text>
            <Text style={styles.emptyTitle}>Không thể tải dữ liệu</Text>
            <Text style={styles.emptySubtitle}>
                Đã xảy ra lỗi khi tải danh sách dòng họ.
            </Text>
            <TouchableOpacity
                style={styles.retryButton}
                onPress={() => refetch()}
                activeOpacity={0.7}
            >
                <Text style={styles.retryButtonText}>Thử lại</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* ── Header ── */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.greeting}>
                            Xin chào,{' '}
                            <Text style={styles.userName}>
                                {user?.name || 'bạn'}
                            </Text>
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.logoutButton}
                        onPress={handleLogout}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Text style={styles.logoutButtonText}>Đăng xuất</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.headerIcon}>
                    <Text style={styles.headerIconEmoji}>🌳</Text>
                </View>
                <Text style={styles.headerTitle}>Chọn Dòng Họ</Text>
                <Text style={styles.headerSubtitle}>
                    Chọn dòng họ bạn muốn truy cập
                </Text>
            </View>

            {/* ── Content ── */}
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>
                        Đang tải danh sách dòng họ...
                    </Text>
                </View>
            ) : isError ? (
                renderErrorState()
            ) : (
                <FlatList
                    data={tenants}
                    keyExtractor={(item) => item.id}
                    renderItem={renderTenantItem}
                    ListEmptyComponent={renderEmptyState}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={refetch}
                            tintColor={COLORS.primary}
                            colors={[COLORS.primary]}
                        />
                    }
                    ItemSeparatorComponent={() => (
                        <View style={styles.separator} />
                    )}
                />
            )}
        </View>
    );
}

// ─── Styles ──────────────────────────────────────────────────
const COLORS = {
    primary: '#1e6b3a',
    primaryDark: '#14532d',
    primaryLight: '#22c55e',
    accent: '#059669',
    background: '#f0fdf4',
    card: '#ffffff',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    error: '#dc2626',
    white: '#ffffff',
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    // Header
    header: {
        backgroundColor: COLORS.primary,
        paddingTop: 56,
        paddingBottom: 28,
        paddingHorizontal: 24,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        alignItems: 'center',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        marginBottom: 20,
    },
    greeting: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
    },
    userName: {
        fontWeight: '700',
        color: '#ffffff',
    },
    logoutButton: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    logoutButtonText: {
        fontSize: 13,
        color: '#ffffff',
        fontWeight: '600',
    },
    headerIcon: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    headerIconEmoji: {
        fontSize: 32,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.75)',
    },

    // Loading
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 60,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: COLORS.textSecondary,
    },

    // List
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
        flexGrow: 1,
    },
    separator: {
        height: 10,
    },

    // Tenant Card
    tenantCard: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    tenantCardFirst: {
        // Could add special styling for the first card if needed
    },
    tenantIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    tenantIconText: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.primary,
    },
    tenantInfo: {
        flex: 1,
    },
    tenantName: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 2,
    },
    tenantSlug: {
        fontSize: 13,
        color: COLORS.textMuted,
    },
    planBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        marginRight: 8,
    },
    planBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    chevron: {
        fontSize: 24,
        color: COLORS.textMuted,
        fontWeight: '300',
    },

    // Empty State
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingBottom: 60,
    },
    emptyIcon: {
        fontSize: 56,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
    retryButton: {
        marginTop: 20,
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingHorizontal: 28,
        paddingVertical: 12,
    },
    retryButtonText: {
        color: COLORS.white,
        fontSize: 15,
        fontWeight: '600',
    },
});
