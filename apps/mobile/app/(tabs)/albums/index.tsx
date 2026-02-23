/**
 * Albums list screen — `/(tabs)/albums/index`.
 *
 * Displays a filterable, paginated grid of photo albums
 * with cover thumbnails, media counts, and visibility badges.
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
    Image,
    Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { AlbumDto, Visibility } from '@repo/shared/types';

import { useAlbums } from '@/lib/hooks/useApi';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    primaryBg: '#eef2ff',
    card: '#ffffff',
    bg: '#f8fafc',
    bgIndigo: '#f5f3ff',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    accent: '#2563eb',
    accentBg: '#dbeafe',
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_PADDING = 16;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_PADDING * 2 - CARD_GAP) / 2;

// ─── Visibility config ──────────────────────────────────────
const VISIBILITY_CONFIG: Record<Visibility, {
    label: string;
    icon: string;
    color: string;
    bg: string;
}> = {
    PUBLIC: { label: 'Công khai', icon: 'globe-outline', color: '#059669', bg: '#d1fae5' },
    FAMILY: { label: 'Gia đình', icon: 'people-outline', color: '#2563eb', bg: '#dbeafe' },
    BRANCH: { label: 'Chi nhánh', icon: 'git-branch-outline', color: '#d97706', bg: '#fef3c7' },
    PRIVATE: { label: 'Riêng tư', icon: 'lock-closed-outline', color: '#6b7280', bg: '#f3f4f6' },
};

// ─── Album Card ─────────────────────────────────────────────
function AlbumCard({ album }: { album: AlbumDto }) {
    const vis = VISIBILITY_CONFIG[album.visibility] ?? VISIBILITY_CONFIG.PRIVATE;

    return (
        <TouchableOpacity
            style={styles.albumCard}
            onPress={() => router.push(`/(tabs)/albums/${album.id}`)}
            activeOpacity={0.75}
        >
            {/* Cover image */}
            <View style={styles.albumCoverWrapper}>
                {album.coverImage ? (
                    <Image
                        source={{ uri: album.coverImage }}
                        style={styles.albumCover}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.albumCoverPlaceholder}>
                        <Ionicons name="images-outline" size={36} color={COLORS.textMuted} />
                    </View>
                )}

                {/* Media count overlay */}
                <View style={styles.mediaCountBadge}>
                    <Ionicons name="image-outline" size={12} color="#fff" />
                    <Text style={styles.mediaCountText}>
                        {album.mediaCount ?? 0}
                    </Text>
                </View>
            </View>

            {/* Info */}
            <View style={styles.albumInfo}>
                <Text style={styles.albumTitle} numberOfLines={1}>
                    {album.title}
                </Text>
                {album.description ? (
                    <Text style={styles.albumDesc} numberOfLines={1}>
                        {album.description}
                    </Text>
                ) : null}
                <View style={[styles.visibilityBadge, { backgroundColor: vis.bg }]}>
                    <Ionicons name={vis.icon as any} size={10} color={vis.color} />
                    <Text style={[styles.visibilityText, { color: vis.color }]}>
                        {vis.label}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

// ─── Component ──────────────────────────────────────────────
export default function AlbumsScreen() {
    const [page, setPage] = useState(1);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const queryParams = useMemo(() => ({
        page,
        limit: 20,
    }), [page]);

    const { data, isLoading, error, refetch } = useAlbums(queryParams);

    const albums = data?.data ?? [];
    const meta = data?.meta;
    const hasMore = meta ? page < meta.totalPages : false;

    // Filter by search locally
    const filteredAlbums = useMemo(() => {
        if (!searchQuery.trim()) return albums;
        const q = searchQuery.toLowerCase();
        return albums.filter(a =>
            a.title.toLowerCase().includes(q) ||
            a.description?.toLowerCase().includes(q)
        );
    }, [albums, searchQuery]);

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

    // ── Render album item ──
    const renderAlbum = useCallback(
        ({ item }: { item: AlbumDto }) => (
            <AlbumCard album={item} />
        ),
        [],
    );

    // ── Empty state ──
    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View style={styles.emptyContainer}>
                <View style={styles.emptyIconWrapper}>
                    <Ionicons name="images-outline" size={48} color={COLORS.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>Chưa có album nào</Text>
                <Text style={styles.emptySubtitle}>
                    {searchQuery.trim()
                        ? 'Không tìm thấy album phù hợp'
                        : 'Tạo album đầu tiên để lưu trữ kỷ niệm gia đình'}
                </Text>
                <TouchableOpacity
                    style={styles.emptyButton}
                    onPress={() => router.push('/(tabs)/albums/create')}
                    activeOpacity={0.8}
                >
                    <Ionicons name="add" size={18} color="#fff" />
                    <Text style={styles.emptyButtonText}>Tạo album</Text>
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
                        <Text style={styles.headerTitle}>📸 Album Ảnh</Text>
                        <Text style={styles.headerSubtitle}>
                            {meta ? `${meta.total} album` : 'Ảnh và video gia đình'}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => router.push('/(tabs)/albums/create')}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={22} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* ── Search bar ── */}
                <View style={styles.searchBar}>
                    <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Tìm kiếm album..."
                        placeholderTextColor={COLORS.textMuted}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setSearchQuery('')}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* ── Loading ── */}
            {isLoading && page === 1 && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Đang tải album...</Text>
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

            {/* ── Albums grid ── */}
            {!isLoading && !error && (
                <FlatList
                    data={filteredAlbums}
                    renderItem={renderAlbum}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={styles.gridRow}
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

    // Search bar
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginHorizontal: 16,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: COLORS.bg,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.text,
        padding: 0,
    },

    // Grid
    gridRow: {
        gap: CARD_GAP,
    },
    listContent: {
        padding: CARD_PADDING,
        paddingBottom: 100,
    },

    // Album card
    albumCard: {
        width: CARD_WIDTH,
        backgroundColor: COLORS.card,
        borderRadius: 16,
        marginBottom: CARD_GAP,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        overflow: 'hidden',
    },
    albumCoverWrapper: {
        width: '100%',
        aspectRatio: 1,
        position: 'relative',
    },
    albumCover: {
        width: '100%',
        height: '100%',
    },
    albumCoverPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    mediaCountBadge: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    mediaCountText: {
        fontSize: 11,
        color: '#fff',
        fontWeight: '700',
    },
    albumInfo: {
        padding: 12,
    },
    albumTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 2,
        letterSpacing: -0.2,
    },
    albumDesc: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginBottom: 6,
    },
    visibilityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    visibilityText: {
        fontSize: 10,
        fontWeight: '700',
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
