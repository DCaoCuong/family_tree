/**
 * Timeline Event Card component.
 *
 * Displays a single timeline event with type icon, date, title,
 * description preview, and importance indicator.
 */
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { TimelineEventDto, EventType } from '@repo/shared/types';

// ─── Event type configuration ───────────────────────────────
const EVENT_TYPE_CONFIG: Record<EventType, {
    icon: string;
    label: string;
    color: string;
    bg: string;
}> = {
    BIRTH: { icon: 'happy-outline', label: 'Sinh', color: '#059669', bg: '#d1fae5' },
    DEATH: { icon: 'flower-outline', label: 'Mất', color: '#6b7280', bg: '#f3f4f6' },
    MARRIAGE: { icon: 'heart-outline', label: 'Hôn nhân', color: '#db2777', bg: '#fce7f3' },
    ACHIEVEMENT: { icon: 'trophy-outline', label: 'Thành tựu', color: '#d97706', bg: '#fef3c7' },
    MIGRATION: { icon: 'airplane-outline', label: 'Di cư', color: '#2563eb', bg: '#dbeafe' },
    HISTORICAL: { icon: 'flag-outline', label: 'Lịch sử', color: '#7c3aed', bg: '#ede9fe' },
    OTHER: { icon: 'ellipsis-horizontal-outline', label: 'Khác', color: '#475569', bg: '#f1f5f9' },
};

// ─── Importance indicator ───────────────────────────────────
function ImportanceDots({ level }: { level: number }) {
    const clamped = Math.max(1, Math.min(5, level));
    return (
        <View style={styles.importanceRow}>
            {Array.from({ length: 5 }).map((_, i) => (
                <View
                    key={i}
                    style={[
                        styles.importanceDot,
                        i < clamped && styles.importanceDotActive,
                    ]}
                />
            ))}
        </View>
    );
}

// ─── Helpers ────────────────────────────────────────────────
function formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('vi-VN', {
            weekday: 'short',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

function truncateText(text: string, maxLen: number): string {
    if (text.length <= maxLen) return text;
    return text.substring(0, maxLen).trim() + '…';
}

// ─── Props ──────────────────────────────────────────────────
interface Props {
    event: TimelineEventDto;
    showConnector?: boolean;
}

// ─── Component ──────────────────────────────────────────────
export function TimelineEventCard({ event, showConnector = true }: Props) {
    const config = EVENT_TYPE_CONFIG[event.eventType] ?? EVENT_TYPE_CONFIG.OTHER;

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => router.push(`/(tabs)/timeline/${event.id}`)}
            activeOpacity={0.7}
        >
            {/* ── Timeline connector ── */}
            <View style={styles.connectorColumn}>
                <View style={[styles.iconCircle, { backgroundColor: config.bg }]}>
                    <Ionicons name={config.icon as any} size={18} color={config.color} />
                </View>
                {showConnector && <View style={styles.connectorLine} />}
            </View>

            {/* ── Card body ── */}
            <View style={styles.card}>
                {/* Date & type label */}
                <View style={styles.cardHeader}>
                    <Text style={styles.dateText}>{formatDate(event.eventDate)}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: config.bg }]}>
                        <Text style={[styles.typeBadgeText, { color: config.color }]}>
                            {config.label}
                        </Text>
                    </View>
                </View>

                {/* Lunar date */}
                {event.eventDateLunar && (
                    <View style={styles.lunarRow}>
                        <Ionicons name="moon-outline" size={12} color="#94a3b8" />
                        <Text style={styles.lunarText}>{event.eventDateLunar}</Text>
                    </View>
                )}

                {/* Title */}
                <Text style={styles.title}>{event.title}</Text>

                {/* Description preview */}
                {event.description && (
                    <Text style={styles.description}>
                        {truncateText(event.description, 120)}
                    </Text>
                )}

                {/* Footer: member & importance */}
                <View style={styles.footer}>
                    {event.memberName ? (
                        <View style={styles.memberTag}>
                            <Ionicons name="person-outline" size={12} color="#1e6b3a" />
                            <Text style={styles.memberName}>{event.memberName}</Text>
                        </View>
                    ) : (
                        <View />
                    )}

                    {event.location && (
                        <View style={styles.locationTag}>
                            <Ionicons name="location-outline" size={12} color="#64748b" />
                            <Text style={styles.locationText}>
                                {truncateText(event.location, 20)}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Importance indicator */}
                <View style={styles.importanceContainer}>
                    <Text style={styles.importanceLabel}>Mức độ</Text>
                    <ImportanceDots level={event.importance} />
                </View>
            </View>
        </TouchableOpacity>
    );
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingRight: 16,
    },

    // Connector column
    connectorColumn: {
        width: 48,
        alignItems: 'center',
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: -1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 1,
    },
    connectorLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#e2e8f0',
        marginTop: -1,
    },

    // Card
    card: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginLeft: 8,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },

    // Card header
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    dateText: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: '500',
    },
    typeBadge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 8,
    },
    typeBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },

    // Lunar date
    lunarRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    lunarText: {
        fontSize: 11,
        color: '#94a3b8',
        fontWeight: '500',
    },

    // Title & description
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 4,
        letterSpacing: -0.2,
    },
    description: {
        fontSize: 13,
        color: '#64748b',
        lineHeight: 19,
        marginBottom: 10,
    },

    // Footer
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    memberTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#dcfce7',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    memberName: {
        fontSize: 11,
        color: '#1e6b3a',
        fontWeight: '600',
    },
    locationTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    locationText: {
        fontSize: 11,
        color: '#64748b',
        fontWeight: '500',
    },

    // Importance
    importanceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    importanceLabel: {
        fontSize: 10,
        color: '#94a3b8',
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    importanceRow: {
        flexDirection: 'row',
        gap: 3,
    },
    importanceDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#e2e8f0',
    },
    importanceDotActive: {
        backgroundColor: '#f59e0b',
    },
});
