/**
 * Timeline list screen — `/(tabs)/timeline/index`.
 *
 * Displays a filterable, paginated list of timeline events
 * with a vertical timeline connector visualization.
 */
import { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Platform,
    TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { EventType, TimelineEventDto } from '@repo/shared/types';

import { useTimeline } from '@/lib/hooks/useApi';
import { TimelineEventCard } from '@/components/features/timeline/EventCard';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#1e6b3a',
    primaryLight: '#22c55e',
    primaryBg: '#dcfce7',
    card: '#ffffff',
    bg: '#f8fafc',
    bgGreen: '#f0fdf4',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    accent: '#2563eb',
    accentBg: '#dbeafe',
};

// ─── Filter chip configuration ──────────────────────────────
interface FilterChip {
    key: EventType | 'ALL';
    label: string;
    icon: string;
    color: string;
    bg: string;
}

const FILTER_CHIPS: FilterChip[] = [
    { key: 'ALL', label: 'Tất cả', icon: 'apps-outline', color: COLORS.primary, bg: COLORS.primaryBg },
    { key: 'BIRTH', label: 'Sinh', icon: 'happy-outline', color: '#059669', bg: '#d1fae5' },
    { key: 'DEATH', label: 'Mất', icon: 'flower-outline', color: '#6b7280', bg: '#f3f4f6' },
    { key: 'MARRIAGE', label: 'Hôn nhân', icon: 'heart-outline', color: '#db2777', bg: '#fce7f3' },
    { key: 'ACHIEVEMENT', label: 'Thành tựu', icon: 'trophy-outline', color: '#d97706', bg: '#fef3c7' },
    { key: 'MIGRATION', label: 'Di cư', icon: 'airplane-outline', color: '#2563eb', bg: '#dbeafe' },
    { key: 'HISTORICAL', label: 'Lịch sử', icon: 'flag-outline', color: '#7c3aed', bg: '#ede9fe' },
    { key: 'OTHER', label: 'Khác', icon: 'ellipsis-horizontal-outline', color: '#475569', bg: '#f1f5f9' },
];

// ─── Component ──────────────────────────────────────────────
export default function TimelineScreen() {
    const [activeFilter, setActiveFilter] = useState<EventType | 'ALL'>('ALL');
    const [page, setPage] = useState(1);
    const [refreshing, setRefreshing] = useState(false);

    const queryParams = useMemo(() => ({
        page,
        limit: 20,
        ...(activeFilter !== 'ALL' ? { eventType: activeFilter as EventType } : {}),
    }), [page, activeFilter]);

    const { data, isLoading, error, refetch } = useTimeline(queryParams);

    const events = data?.data ?? [];
    const meta = data?.meta;
    const hasMore = meta ? page < meta.totalPages : false;

    // ── Handlers ──
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        setPage(1);
        await refetch();
        setRefreshing(false);
    }, [refetch]);

    const handleLoadMore = useCallback(() => {
        if (hasMore && !isLoading) {
            setPage((p) => p + 1);
        }
    }, [hasMore, isLoading]);

    const handleFilterChange = useCallback((filter: EventType | 'ALL') => {
        setActiveFilter(filter);
        setPage(1);
    }, []);

    // ── Render event item ──
    const renderEvent = useCallback(
        ({ item, index }: { item: TimelineEventDto; index: number }) => (
            <TimelineEventCard
                event={item}
                showConnector={index < events.length - 1}
            />
        ),
        [events.length],
    );

    // ── Empty state ──
    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View style={styles.emptyContainer}>
                <View style={styles.emptyIconWrapper}>
                    <Ionicons name="time-outline" size={48} color={COLORS.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>Chưa có sự kiện nào</Text>
                <Text style={styles.emptySubtitle}>
                    {activeFilter !== 'ALL'
                        ? 'Không tìm thấy sự kiện với bộ lọc hiện tại'
                        : 'Hãy thêm sự kiện đầu tiên cho dòng họ'}
                </Text>
                <TouchableOpacity
                    style={styles.emptyButton}
                    onPress={() => router.push('/(tabs)/timeline/create')}
                    activeOpacity={0.8}
                >
                    <Ionicons name="add" size={18} color="#fff" />
                    <Text style={styles.emptyButtonText}>Thêm sự kiện</Text>
                </TouchableOpacity>
            </View>
        );
    };

    // ── Footer loader ──
    const renderFooter = () => {
        if (!hasMore) return <View style={{ height: 24 }} />;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.footerText}>Đang tải thêm...</Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* ── Header ── */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerTitle}>📅 Dòng Thời Gian</Text>
                        <Text style={styles.headerSubtitle}>
                            {meta ? `${meta.total} sự kiện` : 'Các sự kiện gia đình'}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => router.push('/(tabs)/timeline/create')}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={22} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* ── Filter chips ── */}
                <FlatList
                    data={FILTER_CHIPS}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.key}
                    contentContainerStyle={styles.filterRow}
                    renderItem={({ item }) => {
                        const isActive = activeFilter === item.key;
                        return (
                            <TouchableOpacity
                                style={[
                                    styles.filterChip,
                                    isActive && { backgroundColor: item.bg, borderColor: item.color },
                                ]}
                                onPress={() => handleFilterChange(item.key)}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name={item.icon as any}
                                    size={14}
                                    color={isActive ? item.color : COLORS.textMuted}
                                />
                                <Text
                                    style={[
                                        styles.filterChipText,
                                        isActive && { color: item.color, fontWeight: '700' },
                                    ]}
                                >
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>

            {/* ── Loading ── */}
            {isLoading && page === 1 && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Đang tải sự kiện...</Text>
                </View>
            )}

            {/* ── Error ── */}
            {error && (
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={36} color="#dc2626" />
                    <Text style={styles.errorTitle}>Không thể tải dữ liệu</Text>
                    <Text style={styles.errorSubtitle}>Vui lòng thử lại sau</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={() => refetch()}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.retryText}>Thử lại</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* ── Event list ── */}
            {!isLoading && !error && (
                <FlatList
                    data={events}
                    renderItem={renderEvent}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={renderEmpty}
                    ListFooterComponent={renderFooter}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor={COLORS.primary}
                            colors={[COLORS.primary]}
                        />
                    }
                />
            )}
        </View>
    );
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },

    // Header
    header: {
        backgroundColor: COLORS.card,
        paddingTop: Platform.OS === 'ios' ? 56 : 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 2,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 14,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 4,
    },

    // Filter chips
    filterRow: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        backgroundColor: '#fff',
    },
    filterChipText: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontWeight: '500',
    },

    // List
    listContent: {
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 100,
    },

    // Loading
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        color: COLORS.textMuted,
    },

    // Error
    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        gap: 8,
    },
    errorTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
        marginTop: 4,
    },
    errorSubtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 12,
        paddingHorizontal: 24,
        paddingVertical: 10,
        backgroundColor: COLORS.primary,
        borderRadius: 10,
    },
    retryText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },

    // Empty
    emptyContainer: {
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: 32,
    },
    emptyIconWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 6,
    },
    emptySubtitle: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 20,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    emptyButtonText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },

    // Footer loader
    footerLoader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 20,
    },
    footerText: {
        fontSize: 13,
        color: COLORS.textMuted,
    },
});
