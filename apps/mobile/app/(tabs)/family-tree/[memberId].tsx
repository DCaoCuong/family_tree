/**
 * Member Detail screen — `/family-tree/[memberId]`.
 *
 * Shown as a modal. Displays the member profile with avatar, dates,
 * relationships (parents, spouse, children) and action buttons.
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
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { Gender, FamilyMemberDto } from '@repo/shared/types';

import {
    useFamilyMember,
    useDeleteMember,
    useFamilyMembers,
} from '@/lib/hooks/useApi';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#1e6b3a',
    primaryLight: '#22c55e',
    primaryBg: '#dcfce7',
    card: '#ffffff',
    bg: '#f0fdf4',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    error: '#dc2626',
    errorBg: '#fef2f2',
    male: '#2563eb',
    maleBg: '#dbeafe',
    female: '#db2777',
    femaleBg: '#fce7f3',
    other: '#7c3aed',
    otherBg: '#ede9fe',
};

const genderConfig: Record<Gender, { bg: string; fg: string; label: string }> = {
    MALE: { bg: COLORS.maleBg, fg: COLORS.male, label: 'Nam' },
    FEMALE: { bg: COLORS.femaleBg, fg: COLORS.female, label: 'Nữ' },
    OTHER: { bg: COLORS.otherBg, fg: COLORS.other, label: 'Khác' },
};

// ─── Helpers ────────────────────────────────────────────────
function formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
        return dateStr;
    }
}

function getInitial(name: string): string {
    const parts = name.trim().split(/\s+/);
    return parts.length > 0 ? parts[parts.length - 1].charAt(0).toUpperCase() : '?';
}

// ─── Info Row ───────────────────────────────────────────────
function InfoRow({
    icon,
    label,
    value,
}: {
    icon: string;
    label: string;
    value: string;
}) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
                <Ionicons name={icon as any} size={16} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );
}

// ─── Relationship link ──────────────────────────────────────
function RelationLink({
    label,
    member,
    icon,
}: {
    label: string;
    member: FamilyMemberDto | undefined;
    icon: string;
}) {
    if (!member) return null;

    return (
        <TouchableOpacity
            style={styles.relationItem}
            onPress={() => router.push(`/(tabs)/family-tree/${member.id}`)}
            activeOpacity={0.7}
        >
            <View style={styles.relationLeft}>
                <View style={styles.relationAvatar}>
                    <Ionicons name={icon as any} size={16} color={COLORS.primary} />
                </View>
                <View>
                    <Text style={styles.relationLabel}>{label}</Text>
                    <Text style={styles.relationName}>{member.fullName}</Text>
                </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
    );
}

// ─── Component ──────────────────────────────────────────────
export default function MemberDetailScreen() {
    const { memberId } = useLocalSearchParams<{ memberId: string }>();
    const { data: member, isLoading, error } = useFamilyMember(memberId!);
    const { data: membersData } = useFamilyMembers({ limit: 500 });
    const deleteMutation = useDeleteMember();

    const allMembers = membersData?.data ?? [];

    const handleDelete = useCallback(() => {
        Alert.alert(
            'Xóa thành viên',
            `Bạn có chắc muốn xóa ${member?.fullName}?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteMutation.mutateAsync(memberId!);
                            router.back();
                        } catch {
                            Alert.alert('Lỗi', 'Không thể xóa thành viên');
                        }
                    },
                },
            ],
        );
    }, [member, memberId]);

    // ── Loading ──
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    // ── Error / not found ──
    if (error || !member) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
                <Text style={styles.errorText}>Không tìm thấy thành viên</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backLinkBtn}>
                    <Text style={styles.backLinkText}>← Quay lại</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const gc = genderConfig[member.gender] ?? genderConfig.OTHER;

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
                {/* ── Profile header ── */}
                <View style={styles.profileHeader}>
                    <View style={[styles.avatarLarge, { backgroundColor: gc.bg }]}>
                        <Text style={[styles.avatarLargeText, { color: gc.fg }]}>
                            {getInitial(member.fullName)}
                        </Text>
                    </View>

                    <Text style={styles.memberName}>{member.fullName}</Text>

                    <View style={styles.badgeRow}>
                        <View style={[styles.badge, { backgroundColor: gc.bg }]}>
                            <Text style={[styles.badgeText, { color: gc.fg }]}>{gc.label}</Text>
                        </View>
                        <View style={[styles.badge, { backgroundColor: COLORS.primaryBg }]}>
                            <Text style={[styles.badgeText, { color: COLORS.primary }]}>
                                Đời {member.generation}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* ── Information card ── */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Thông tin cá nhân</Text>

                    {member.birthName && (
                        <InfoRow icon="person-outline" label="Tên húy" value={member.birthName} />
                    )}
                    {member.alias && (
                        <InfoRow icon="pricetag-outline" label="Bí danh" value={member.alias} />
                    )}
                    {member.posthumousName && (
                        <InfoRow icon="ribbon-outline" label="Thụy hiệu" value={member.posthumousName} />
                    )}
                    <InfoRow icon="calendar-outline" label="Ngày sinh" value={formatDate(member.birthDate)} />
                    {member.birthDateLunar && (
                        <InfoRow icon="moon-outline" label="Ngày sinh (ÂL)" value={member.birthDateLunar} />
                    )}
                    {member.deathDate && (
                        <InfoRow icon="flower-outline" label="Ngày mất" value={formatDate(member.deathDate)} />
                    )}
                    {member.deathDateLunar && (
                        <InfoRow icon="moon-outline" label="Ngày mất (ÂL)" value={member.deathDateLunar} />
                    )}
                    {member.birthPlace && (
                        <InfoRow icon="location-outline" label="Nơi sinh" value={member.birthPlace} />
                    )}
                    {member.currentPlace && (
                        <InfoRow icon="home-outline" label="Nơi ở" value={member.currentPlace} />
                    )}
                    {member.occupation && (
                        <InfoRow icon="briefcase-outline" label="Nghề nghiệp" value={member.occupation} />
                    )}
                </View>

                {/* ── Biography ── */}
                {member.biography && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Tiểu sử</Text>
                        <Text style={styles.biography}>{member.biography}</Text>
                    </View>
                )}

                {/* ── Relationships ── */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Quan hệ gia đình</Text>

                    <RelationLink
                        label="Cha"
                        member={member.fatherId ? allMembers.find((m) => m.id === member.fatherId) : undefined}
                        icon="man-outline"
                    />
                    <RelationLink
                        label="Mẹ"
                        member={member.motherId ? allMembers.find((m) => m.id === member.motherId) : undefined}
                        icon="woman-outline"
                    />
                    <RelationLink
                        label="Vợ / Chồng"
                        member={member.spouseId ? allMembers.find((m) => m.id === member.spouseId) : undefined}
                        icon="heart-outline"
                    />

                    {/* Children */}
                    {allMembers
                        .filter((m) => m.fatherId === memberId || m.motherId === memberId)
                        .map((child) => (
                            <RelationLink
                                key={child.id}
                                label="Con"
                                member={child}
                                icon="people-outline"
                            />
                        ))}

                    {!member.fatherId &&
                        !member.motherId &&
                        !member.spouseId &&
                        !allMembers.some(
                            (m) => m.fatherId === memberId || m.motherId === memberId,
                        ) && (
                            <Text style={styles.noRelation}>Chưa có thông tin quan hệ</Text>
                        )}
                </View>

                {/* ── Action buttons ── */}
                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.actionPrimary]}
                        onPress={() =>
                            router.push(`/(tabs)/family-tree/edit/${memberId}`)
                        }
                        activeOpacity={0.85}
                    >
                        <Ionicons name="create-outline" size={18} color="#fff" />
                        <Text style={styles.actionPrimaryText}>Chỉnh Sửa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionBtn, styles.actionDanger]}
                        onPress={handleDelete}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                        <Text style={styles.actionDangerText}>Xóa</Text>
                    </TouchableOpacity>
                </View>

                {/* ── Add child ── */}
                <TouchableOpacity
                    style={styles.addChildBtn}
                    activeOpacity={0.8}
                    onPress={() => router.push('/(tabs)/family-tree/create')}
                >
                    <Ionicons name="person-add-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.addChildText}>Thêm thành viên mới</Text>
                </TouchableOpacity>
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
        top: 52,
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

    // Profile header
    profileHeader: {
        alignItems: 'center',
        paddingTop: 64,
        paddingBottom: 24,
        paddingHorizontal: 24,
    },
    avatarLarge: {
        width: 88,
        height: 88,
        borderRadius: 44,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    avatarLargeText: {
        fontSize: 36,
        fontWeight: '800',
    },
    memberName: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 10,
        letterSpacing: -0.3,
        textAlign: 'center',
    },
    badgeRow: {
        flexDirection: 'row',
        gap: 8,
    },
    badge: {
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 12,
    },
    badgeText: {
        fontSize: 13,
        fontWeight: '700',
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

    // Biography
    biography: {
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
    actionPrimary: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    actionPrimaryText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 15,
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

    // Relationship links
    relationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
    },
    relationLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    relationAvatar: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: COLORS.primaryBg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    relationLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    relationName: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '600',
        marginTop: 1,
    },
    noRelation: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: 'center',
        paddingVertical: 12,
        fontStyle: 'italic',
    },

    // Add child button
    addChildBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 16,
        marginTop: 8,
        paddingVertical: 14,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        backgroundColor: COLORS.primaryBg,
    },
    addChildText: {
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 14,
    },
});
