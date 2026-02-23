/**
 * Timeline Event Detail screen — `/(tabs)/timeline/[eventId]`.
 *
 * Shown as a modal. Displays full event information with type-specific
 * styling, date/lunar date, location, linked member, and action buttons.
 */
import { useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { EventType } from '@repo/shared/types';

import { useTimelineEvent, useDeleteTimelineEvent } from '@/lib/hooks/useApi';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#1e6b3a',
    primaryLight: '#22c55e',
    primaryBg: '#dcfce7',
    card: '#ffffff',
    bg: '#f8fafc',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    error: '#dc2626',
    errorBg: '#fef2f2',
};

// ─── Event type config ──────────────────────────────────────
const EVENT_TYPE_CONFIG: Record<EventType, {
    icon: string;
    label: string;
    color: string;
    bg: string;
    gradientFrom: string;
}> = {
    BIRTH: { icon: 'happy-outline', label: 'Sinh', color: '#059669', bg: '#d1fae5', gradientFrom: '#ecfdf5' },
    DEATH: { icon: 'flower-outline', label: 'Mất', color: '#6b7280', bg: '#f3f4f6', gradientFrom: '#f9fafb' },
    MARRIAGE: { icon: 'heart-outline', label: 'Hôn nhân', color: '#db2777', bg: '#fce7f3', gradientFrom: '#fdf2f8' },
    ACHIEVEMENT: { icon: 'trophy-outline', label: 'Thành tựu', color: '#d97706', bg: '#fef3c7', gradientFrom: '#fffbeb' },
    MIGRATION: { icon: 'airplane-outline', label: 'Di cư', color: '#2563eb', bg: '#dbeafe', gradientFrom: '#eff6ff' },
    HISTORICAL: { icon: 'flag-outline', label: 'Lịch sử', color: '#7c3aed', bg: '#ede9fe', gradientFrom: '#f5f3ff' },
    OTHER: { icon: 'ellipsis-horizontal-outline', label: 'Khác', color: '#475569', bg: '#f1f5f9', gradientFrom: '#f8fafc' },
};

// ─── Helpers ────────────────────────────────────────────────
function formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('vi-VN', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

function getImportanceLabel(level: number): string {
    switch (level) {
        case 1: return 'Thấp';
        case 2: return 'Bình thường';
        case 3: return 'Trung bình';
        case 4: return 'Quan trọng';
        case 5: return 'Rất quan trọng';
        default: return 'Bình thường';
    }
}

function getImportanceColor(level: number): string {
    if (level >= 4) return '#dc2626';
    if (level >= 3) return '#d97706';
    return '#059669';
}

// ─── Info Row ───────────────────────────────────────────────
function InfoRow({
    icon,
    label,
    value,
    valueColor,
}: {
    icon: string;
    label: string;
    value: string;
    valueColor?: string;
}) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
                <Ionicons name={icon as any} size={16} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={[styles.infoValue, valueColor ? { color: valueColor } : undefined]}>
                    {value}
                </Text>
            </View>
        </View>
    );
}

// ─── Importance Indicator ───────────────────────────────────
function ImportanceBar({ level }: { level: number }) {
    const clamped = Math.max(1, Math.min(5, level));
    const color = getImportanceColor(clamped);

    return (
        <View style={styles.importanceBar}>
            {Array.from({ length: 5 }).map((_, i) => (
                <View
                    key={i}
                    style={[
                        styles.importanceSegment,
                        i < clamped && { backgroundColor: color },
                    ]}
                />
            ))}
        </View>
    );
}

// ─── Component ──────────────────────────────────────────────
export default function EventDetailScreen() {
    const { eventId } = useLocalSearchParams<{ eventId: string }>();
    const { data: event, isLoading, error } = useTimelineEvent(eventId!);
    const deleteMutation = useDeleteTimelineEvent();

    const handleDelete = useCallback(() => {
        Alert.alert(
            'Xóa sự kiện',
            `Bạn có chắc muốn xóa "${event?.title}"?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteMutation.mutateAsync(eventId!);
                            router.back();
                        } catch {
                            Alert.alert('Lỗi', 'Không thể xóa sự kiện');
                        }
                    },
                },
            ],
        );
    }, [event, eventId, deleteMutation]);

    // ── Loading ──
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    // ── Error / not found ──
    if (error || !event) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
                <Text style={styles.errorText}>Không tìm thấy sự kiện</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backLinkBtn}>
                    <Text style={styles.backLinkText}>← Quay lại</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const config = EVENT_TYPE_CONFIG[event.eventType] ?? EVENT_TYPE_CONFIG.OTHER;

    return (
        <View style={styles.container}>
            {/* ── Close button ── */}
            <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => router.back()}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
                <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* ── Hero header ── */}
                <View style={[styles.heroHeader, { backgroundColor: config.gradientFrom }]}>
                    <View style={[styles.heroIconCircle, { backgroundColor: config.bg }]}>
                        <Ionicons name={config.icon as any} size={32} color={config.color} />
                    </View>

                    <View style={[styles.typeBadge, { backgroundColor: config.bg }]}>
                        <Text style={[styles.typeBadgeText, { color: config.color }]}>
                            {config.label}
                        </Text>
                    </View>

                    <Text style={styles.eventTitle}>{event.title}</Text>

                    <Text style={styles.eventDate}>{formatDate(event.eventDate)}</Text>
                    {event.eventDateLunar && (
                        <View style={styles.lunarRow}>
                            <Ionicons name="moon-outline" size={13} color={COLORS.textMuted} />
                            <Text style={styles.lunarText}>{event.eventDateLunar}</Text>
                        </View>
                    )}
                </View>

                {/* ── Details card ── */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Chi tiết sự kiện</Text>

                    <InfoRow
                        icon="calendar-outline"
                        label="Ngày sự kiện"
                        value={formatDate(event.eventDate)}
                    />

                    {event.eventDateLunar && (
                        <InfoRow
                            icon="moon-outline"
                            label="Ngày âm lịch"
                            value={event.eventDateLunar}
                        />
                    )}

                    {event.location && (
                        <InfoRow
                            icon="location-outline"
                            label="Địa điểm"
                            value={event.location}
                        />
                    )}

                    {event.memberName && (
                        <InfoRow
                            icon="person-outline"
                            label="Thành viên liên quan"
                            value={event.memberName}
                        />
                    )}

                    <InfoRow
                        icon="flag-outline"
                        label="Loại sự kiện"
                        value={config.label}
                        valueColor={config.color}
                    />

                    {/* Importance */}
                    <View style={styles.infoRow}>
                        <View style={styles.infoIconWrap}>
                            <Ionicons name="star-outline" size={16} color={COLORS.primary} />
                        </View>
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Mức độ quan trọng</Text>
                            <View style={styles.importanceDetail}>
                                <Text style={[
                                    styles.infoValue,
                                    { color: getImportanceColor(event.importance) },
                                ]}>
                                    {getImportanceLabel(event.importance)}
                                </Text>
                                <ImportanceBar level={event.importance} />
                            </View>
                        </View>
                    </View>
                </View>

                {/* ── Description card ── */}
                {event.description && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Mô tả</Text>
                        <Text style={styles.descriptionText}>{event.description}</Text>
                    </View>
                )}

                {/* ── Action buttons ── */}
                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.actionDanger]}
                        onPress={handleDelete}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                        <Text style={styles.actionDangerText}>Xóa</Text>
                    </TouchableOpacity>
                </View>

                {/* ── Navigate to member ── */}
                {event.memberId && (
                    <TouchableOpacity
                        style={styles.memberLinkBtn}
                        activeOpacity={0.8}
                        onPress={() => router.push(`/(tabs)/family-tree/${event.memberId}`)}
                    >
                        <Ionicons name="person-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.memberLinkText}>
                            Xem thành viên: {event.memberName}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
                    </TouchableOpacity>
                )}
            </ScrollView>
        </View>
    );
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    scrollContent: {
        paddingBottom: 48,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.bg,
        gap: 12,
    },
    errorText: {
        fontSize: 16,
        color: COLORS.error,
        fontWeight: '600',
    },
    backLinkBtn: { padding: 8 },
    backLinkText: { color: COLORS.primary, fontWeight: '600', fontSize: 14 },

    // Close
    closeBtn: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 52 : 16,
        right: 20,
        zIndex: 10,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },

    // Hero header
    heroHeader: {
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 72 : 48,
        paddingBottom: 28,
        paddingHorizontal: 24,
    },
    heroIconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    typeBadge: {
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 10,
        marginBottom: 12,
    },
    typeBadgeText: {
        fontSize: 13,
        fontWeight: '700',
    },
    eventTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        textAlign: 'center',
        letterSpacing: -0.3,
        marginBottom: 8,
    },
    eventDate: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    lunarRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 4,
    },
    lunarText: {
        fontSize: 13,
        color: COLORS.textMuted,
        fontWeight: '500',
    },

    // Card
    card: {
        backgroundColor: COLORS.card,
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 18,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 14,
    },

    // Info row
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 14,
    },
    infoIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: COLORS.primaryBg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '500',
    },

    // Importance
    importanceDetail: {
        gap: 6,
    },
    importanceBar: {
        flexDirection: 'row',
        gap: 3,
        marginTop: 4,
    },
    importanceSegment: {
        width: 28,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#e2e8f0',
    },

    // Description
    descriptionText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 22,
    },

    // Actions
    actionsRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        gap: 12,
        marginTop: 4,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 14,
        gap: 8,
    },
    actionDanger: {
        backgroundColor: COLORS.errorBg,
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    actionDangerText: {
        color: COLORS.error,
        fontWeight: '700',
        fontSize: 15,
    },

    // Member link
    memberLinkBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginHorizontal: 16,
        marginTop: 8,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        backgroundColor: COLORS.primaryBg,
    },
    memberLinkText: {
        flex: 1,
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 14,
    },
});
