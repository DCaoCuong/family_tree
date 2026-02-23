/**
 * Album detail screen — `/(tabs)/albums/[albumId]`.
 *
 * Displays album info, media grid with thumbnails,
 * camera/upload integration, and full-screen viewer.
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
    Alert,
    Image,
    Dimensions,
    Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { MediaDto, Visibility } from '@repo/shared/types';

import { useAlbum, useUploadMedia, useDeleteMedia } from '@/lib/hooks/useApi';
import { mediaApi } from '@/lib/api/media';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CameraUpload } from '@/components/features/media/CameraUpload';
import { MediaViewer } from '@/components/features/media/MediaViewer';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    primaryBg: '#eef2ff',
    card: '#ffffff',
    bg: '#f8fafc',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    danger: '#dc2626',
    dangerBg: '#fef2f2',
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const THUMB_GAP = 3;
const THUMB_COLS = 3;
const THUMB_SIZE = (SCREEN_WIDTH - THUMB_GAP * (THUMB_COLS + 1)) / THUMB_COLS;

// ─── Visibility config ──────────────────────────────────────
const VISIBILITY_CONFIG: Record<Visibility, { label: string; icon: string; color: string; bg: string }> = {
    PUBLIC: { label: 'Công khai', icon: 'globe-outline', color: '#059669', bg: '#d1fae5' },
    FAMILY: { label: 'Gia đình', icon: 'people-outline', color: '#2563eb', bg: '#dbeafe' },
    BRANCH: { label: 'Chi nhánh', icon: 'git-branch-outline', color: '#d97706', bg: '#fef3c7' },
    PRIVATE: { label: 'Riêng tư', icon: 'lock-closed-outline', color: '#6b7280', bg: '#f3f4f6' },
};

// ─── Component ──────────────────────────────────────────────
export default function AlbumDetailScreen() {
    const { albumId } = useLocalSearchParams<{ albumId: string }>();
    const queryClient = useQueryClient();

    const { data: album, isLoading: albumLoading, refetch: refetchAlbum } = useAlbum(albumId!);
    const { data: mediaData, isLoading: mediaLoading, refetch: refetchMedia } = useQuery({
        queryKey: ['media', { albumId }],
        queryFn: () => mediaApi.getAll({ albumId } as any),
        enabled: !!albumId,
    });
    const deleteMediaMutation = useDeleteMedia();

    const [refreshing, setRefreshing] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [viewerVisible, setViewerVisible] = useState(false);
    const [viewerIndex, setViewerIndex] = useState(0);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const media = mediaData?.data ?? [];

    // ── Handlers ──
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([refetchAlbum(), refetchMedia()]);
        setRefreshing(false);
    }, [refetchAlbum, refetchMedia]);

    const handleOpenViewer = useCallback((index: number) => {
        if (selectionMode) {
            toggleSelection(media[index].id);
            return;
        }
        setViewerIndex(index);
        setViewerVisible(true);
    }, [selectionMode, media]);

    const toggleSelection = useCallback((id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            // Exit selection mode if nothing selected
            if (next.size === 0) setSelectionMode(false);
            return next;
        });
    }, []);

    const handleLongPress = useCallback((id: string) => {
        setSelectionMode(true);
        setSelectedIds(new Set([id]));
    }, []);

    const handleDeleteSelected = useCallback(() => {
        if (selectedIds.size === 0) return;
        Alert.alert(
            'Xóa ảnh',
            `Bạn có chắc muốn xóa ${selectedIds.size} ảnh đã chọn?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await Promise.all(
                                Array.from(selectedIds).map(id => deleteMediaMutation.mutateAsync(id))
                            );
                            setSelectionMode(false);
                            setSelectedIds(new Set());
                            refetchMedia();
                        } catch {
                            Alert.alert('Lỗi', 'Không thể xóa ảnh');
                        }
                    },
                },
            ],
        );
    }, [selectedIds, deleteMediaMutation, refetchMedia]);

    const handleUploadSuccess = useCallback(() => {
        setShowUpload(false);
        queryClient.invalidateQueries({ queryKey: ['media'] });
        queryClient.invalidateQueries({ queryKey: ['albums'] });
        refetchMedia();
        refetchAlbum();
    }, [queryClient, refetchMedia, refetchAlbum]);

    const vis = album ? (VISIBILITY_CONFIG[album.visibility] ?? VISIBILITY_CONFIG.PRIVATE) : null;
    const isLoading = albumLoading || mediaLoading;

    // ── Render media thumbnail ──
    const renderThumbnail = useCallback(({ item, index }: { item: MediaDto; index: number }) => {
        const isSelected = selectedIds.has(item.id);
        return (
            <TouchableOpacity
                style={[styles.thumbWrapper, isSelected && styles.thumbSelected]}
                onPress={() => handleOpenViewer(index)}
                onLongPress={() => handleLongPress(item.id)}
                activeOpacity={0.8}
            >
                <Image
                    source={{ uri: item.url }}
                    style={styles.thumbImage}
                    resizeMode="cover"
                />
                {selectionMode && (
                    <View style={[styles.selectOverlay, isSelected && styles.selectOverlayActive]}>
                        <Ionicons
                            name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                            size={24}
                            color={isSelected ? COLORS.primary : '#fff'}
                        />
                    </View>
                )}
                {item.caption ? (
                    <View style={styles.captionOverlay}>
                        <Text style={styles.captionText} numberOfLines={1}>
                            {item.caption}
                        </Text>
                    </View>
                ) : null}
            </TouchableOpacity>
        );
    }, [selectionMode, selectedIds, handleOpenViewer, handleLongPress]);

    // ── Empty media state ──
    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View style={styles.emptyContainer}>
                <View style={styles.emptyIconWrapper}>
                    <Ionicons name="camera-outline" size={48} color={COLORS.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>Chưa có ảnh nào</Text>
                <Text style={styles.emptySubtitle}>
                    Chụp ảnh hoặc chọn từ thư viện để thêm vào album
                </Text>
                <TouchableOpacity
                    style={styles.emptyButton}
                    onPress={() => setShowUpload(true)}
                    activeOpacity={0.8}
                >
                    <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
                    <Text style={styles.emptyButtonText}>Tải ảnh lên</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* ── Header ── */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => {
                        if (selectionMode) {
                            setSelectionMode(false);
                            setSelectedIds(new Set());
                        } else {
                            router.back();
                        }
                    }}
                    style={styles.headerBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Ionicons
                        name={selectionMode ? 'close' : 'arrow-back'}
                        size={22}
                        color={COLORS.text}
                    />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {selectionMode
                            ? `Đã chọn ${selectedIds.size} ảnh`
                            : album?.title ?? 'Album'
                        }
                    </Text>
                    {!selectionMode && vis && (
                        <View style={[styles.headerBadge, { backgroundColor: vis.bg }]}>
                            <Ionicons name={vis.icon as any} size={10} color={vis.color} />
                            <Text style={[styles.headerBadgeText, { color: vis.color }]}>
                                {vis.label}
                            </Text>
                        </View>
                    )}
                </View>

                {selectionMode ? (
                    <TouchableOpacity
                        onPress={handleDeleteSelected}
                        style={styles.deleteBtn}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="trash-outline" size={18} color="#fff" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        onPress={() => setShowUpload(true)}
                        style={styles.uploadBtn}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
                        <Text style={styles.uploadBtnText}>Tải lên</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* ── Album description ── */}
            {album?.description && !selectionMode ? (
                <View style={styles.descriptionBar}>
                    <Ionicons name="document-text-outline" size={14} color={COLORS.textMuted} />
                    <Text style={styles.descriptionText} numberOfLines={2}>
                        {album.description}
                    </Text>
                </View>
            ) : null}

            {/* ── Stats bar ── */}
            {!selectionMode && (
                <View style={styles.statsBar}>
                    <View style={styles.statItem}>
                        <Ionicons name="image-outline" size={16} color={COLORS.primary} />
                        <Text style={styles.statText}>{media.length} ảnh</Text>
                    </View>
                </View>
            )}

            {/* ── Loading ── */}
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Đang tải album...</Text>
                </View>
            )}

            {/* ── Media grid ── */}
            {!isLoading && (
                <FlatList
                    data={media}
                    renderItem={renderThumbnail}
                    keyExtractor={(item) => item.id}
                    numColumns={THUMB_COLS}
                    contentContainerStyle={styles.gridContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={renderEmpty}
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

            {/* ── Upload modal ── */}
            <Modal
                visible={showUpload}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowUpload(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity
                            onPress={() => setShowUpload(false)}
                            style={styles.headerBtn}
                        >
                            <Ionicons name="close" size={22} color={COLORS.text} />
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>Tải ảnh lên</Text>
                        <View style={{ width: 40 }} />
                    </View>
                    <CameraUpload
                        albumId={albumId!}
                        onSuccess={handleUploadSuccess}
                    />
                </View>
            </Modal>

            {/* ── Full-screen media viewer ── */}
            <MediaViewer
                visible={viewerVisible}
                media={media}
                initialIndex={viewerIndex}
                onClose={() => setViewerVisible(false)}
            />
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 56 : 16,
        paddingBottom: 12,
        paddingHorizontal: 16,
        backgroundColor: COLORS.card,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 2,
    },
    headerBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.bg,
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        letterSpacing: -0.3,
    },
    headerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 4,
    },
    headerBadgeText: {
        fontSize: 10,
        fontWeight: '700',
    },
    uploadBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    uploadBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 13,
    },
    deleteBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.danger,
    },

    // Description
    descriptionBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: COLORS.card,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    descriptionText: {
        flex: 1,
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 18,
    },

    // Stats
    statsBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: COLORS.primaryBg,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        fontSize: 13,
        color: COLORS.primary,
        fontWeight: '600',
    },

    // Grid
    gridContent: {
        gap: THUMB_GAP,
        padding: THUMB_GAP,
    },
    thumbWrapper: {
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        margin: THUMB_GAP / 2,
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
    },
    thumbSelected: {
        borderWidth: 3,
        borderColor: COLORS.primary,
        borderRadius: 6,
    },
    thumbImage: {
        width: '100%',
        height: '100%',
    },
    selectOverlay: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectOverlayActive: {
        backgroundColor: '#fff',
    },
    captionOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 6,
        paddingVertical: 3,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    captionText: {
        fontSize: 10,
        color: '#fff',
        fontWeight: '500',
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

    // Modal
    modalContainer: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 56 : 16,
        paddingBottom: 12,
        paddingHorizontal: 16,
        backgroundColor: COLORS.card,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
});
