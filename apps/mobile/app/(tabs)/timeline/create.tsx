/**
 * Create Timeline Event screen — `/(tabs)/timeline/create`.
 *
 * Full-featured form for adding a new timeline event.
 * Includes event type picker, date fields, member picker,
 * importance slider, and description.
 */
import { useState, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { EventType, FamilyMemberDto, TimelineEventDto } from '@repo/shared/types';

import { useCreateTimelineEvent, useFamilyMembers } from '@/lib/hooks/useApi';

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
    borderFocus: '#1e6b3a',
    error: '#dc2626',
    errorBg: '#fef2f2',
    disabled: '#cbd5e1',
};

// ─── Event type options ─────────────────────────────────────
const EVENT_TYPES: {
    key: EventType;
    label: string;
    icon: string;
    color: string;
    bg: string;
}[] = [
        { key: 'BIRTH', label: 'Sinh', icon: 'happy-outline', color: '#059669', bg: '#d1fae5' },
        { key: 'DEATH', label: 'Mất', icon: 'flower-outline', color: '#6b7280', bg: '#f3f4f6' },
        { key: 'MARRIAGE', label: 'Hôn nhân', icon: 'heart-outline', color: '#db2777', bg: '#fce7f3' },
        { key: 'ACHIEVEMENT', label: 'Thành tựu', icon: 'trophy-outline', color: '#d97706', bg: '#fef3c7' },
        { key: 'MIGRATION', label: 'Di cư', icon: 'airplane-outline', color: '#2563eb', bg: '#dbeafe' },
        { key: 'HISTORICAL', label: 'Lịch sử', icon: 'flag-outline', color: '#7c3aed', bg: '#ede9fe' },
        { key: 'OTHER', label: 'Khác', icon: 'ellipsis-horizontal-outline', color: '#475569', bg: '#f1f5f9' },
    ];

// ─── Form data interface ────────────────────────────────────
interface FormData {
    title: string;
    description: string;
    eventType: EventType;
    eventDate: string;
    eventDateLunar: string;
    location: string;
    importance: number;
    memberId: string;
}

// ─── Validation ─────────────────────────────────────────────
function validateForm(data: FormData): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!data.title || data.title.trim().length < 2) {
        errors.title = 'Tiêu đề phải có ít nhất 2 ký tự';
    }
    if (!data.eventType) {
        errors.eventType = 'Vui lòng chọn loại sự kiện';
    }
    if (!data.eventDate || data.eventDate.trim().length === 0) {
        errors.eventDate = 'Vui lòng nhập ngày sự kiện';
    }
    return errors;
}

// ─── Event Type Picker ──────────────────────────────────────
function EventTypePicker({
    value,
    onChange,
    error,
}: {
    value: EventType;
    onChange: (t: EventType) => void;
    error?: string;
}) {
    return (
        <View>
            <Text style={styles.label}>Loại sự kiện *</Text>
            <View style={styles.eventTypeGrid}>
                {EVENT_TYPES.map((et) => {
                    const isActive = value === et.key;
                    return (
                        <TouchableOpacity
                            key={et.key}
                            onPress={() => onChange(et.key)}
                            style={[
                                styles.eventTypeOption,
                                isActive && { backgroundColor: et.bg, borderColor: et.color },
                            ]}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={et.icon as any}
                                size={18}
                                color={isActive ? et.color : COLORS.textMuted}
                            />
                            <Text
                                style={[
                                    styles.eventTypeLabel,
                                    isActive && { color: et.color, fontWeight: '700' },
                                ]}
                            >
                                {et.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

// ─── Importance Picker ──────────────────────────────────────
function ImportancePicker({
    value,
    onChange,
}: {
    value: number;
    onChange: (v: number) => void;
}) {
    const labels = ['Thấp', 'Bình thường', 'Trung bình', 'Quan trọng', 'Rất quan trọng'];
    const colors = ['#059669', '#2563eb', '#d97706', '#ea580c', '#dc2626'];

    return (
        <View style={styles.fieldGroup}>
            <Text style={styles.label}>Mức độ quan trọng</Text>
            <View style={styles.importanceRow}>
                {[1, 2, 3, 4, 5].map((level) => {
                    const isActive = value >= level;
                    return (
                        <TouchableOpacity
                            key={level}
                            onPress={() => onChange(level)}
                            style={[
                                styles.importanceStar,
                                isActive && { backgroundColor: '#fef3c7' },
                            ]}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={isActive ? 'star' : 'star-outline'}
                                size={22}
                                color={isActive ? '#f59e0b' : '#d1d5db'}
                            />
                        </TouchableOpacity>
                    );
                })}
            </View>
            <Text style={[styles.importanceLabel, { color: colors[value - 1] || '#64748b' }]}>
                {labels[value - 1] || '—'}
            </Text>
        </View>
    );
}

// ─── Member Picker ──────────────────────────────────────────
function MemberPicker({
    value,
    onChange,
    members,
}: {
    value: string;
    onChange: (id: string) => void;
    members: FamilyMemberDto[];
}) {
    const [showPicker, setShowPicker] = useState(false);
    const [search, setSearch] = useState('');

    const selectedMember = members.find((m) => m.id === value);
    const filtered = members.filter((m) =>
        m.fullName.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <View style={styles.fieldGroup}>
            <Text style={styles.label}>Thành viên liên quan</Text>
            <TouchableOpacity
                style={styles.pickerTrigger}
                onPress={() => setShowPicker(!showPicker)}
                activeOpacity={0.7}
            >
                <Text style={selectedMember ? styles.pickerValue : styles.pickerPlaceholder}>
                    {selectedMember ? selectedMember.fullName : 'Chọn thành viên (tùy chọn)'}
                </Text>
                <View style={styles.pickerActions}>
                    {value ? (
                        <TouchableOpacity
                            onPress={() => {
                                onChange('');
                                setShowPicker(false);
                            }}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    ) : null}
                    <Ionicons
                        name={showPicker ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={COLORS.textMuted}
                    />
                </View>
            </TouchableOpacity>

            {showPicker && (
                <View style={styles.pickerDropdown}>
                    <View style={styles.pickerSearch}>
                        <Ionicons name="search-outline" size={16} color={COLORS.textMuted} />
                        <TextInput
                            style={styles.pickerSearchInput}
                            placeholder="Tìm thành viên..."
                            placeholderTextColor={COLORS.textMuted}
                            value={search}
                            onChangeText={setSearch}
                        />
                    </View>
                    <ScrollView style={styles.pickerList} nestedScrollEnabled>
                        {filtered.length === 0 ? (
                            <Text style={styles.pickerEmpty}>Không tìm thấy</Text>
                        ) : (
                            filtered.slice(0, 20).map((m) => (
                                <TouchableOpacity
                                    key={m.id}
                                    style={[
                                        styles.pickerItem,
                                        m.id === value && styles.pickerItemActive,
                                    ]}
                                    onPress={() => {
                                        onChange(m.id);
                                        setShowPicker(false);
                                        setSearch('');
                                    }}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        style={[
                                            styles.pickerItemText,
                                            m.id === value && styles.pickerItemTextActive,
                                        ]}
                                    >
                                        {m.fullName}
                                    </Text>
                                    <Text style={styles.pickerItemSub}>Đời {m.generation}</Text>
                                </TouchableOpacity>
                            ))
                        )}
                    </ScrollView>
                </View>
            )}
        </View>
    );
}

// ─── Component ──────────────────────────────────────────────
export default function CreateTimelineEventScreen() {
    const { data: membersData } = useFamilyMembers({ limit: 500 });
    const createMutation = useCreateTimelineEvent();

    const [formData, setFormData] = useState<FormData>({
        title: '',
        description: '',
        eventType: 'OTHER',
        eventDate: '',
        eventDateLunar: '',
        location: '',
        importance: 3,
        memberId: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const updateField = useCallback(
        <K extends keyof FormData>(key: K, value: FormData[K]) => {
            setFormData((prev) => ({ ...prev, [key]: value }));
            setErrors((prev) => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
        },
        [],
    );

    const handleCreate = useCallback(async () => {
        const validationErrors = validateForm(formData);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        const payload: Omit<TimelineEventDto, 'id' | 'memberName'> = {
            title: formData.title.trim(),
            eventType: formData.eventType,
            eventDate: formData.eventDate.trim(),
            importance: formData.importance,
        };

        if (formData.description.trim()) payload.description = formData.description.trim();
        if (formData.eventDateLunar.trim()) payload.eventDateLunar = formData.eventDateLunar.trim();
        if (formData.location.trim()) payload.location = formData.location.trim();
        if (formData.memberId) payload.memberId = formData.memberId;

        try {
            await createMutation.mutateAsync(payload);
            Alert.alert('Thành công', 'Đã thêm sự kiện mới', [
                {
                    text: 'Quay lại',
                    onPress: () => router.back(),
                },
            ]);
        } catch (e: any) {
            Alert.alert(
                'Lỗi',
                e?.response?.data?.message ?? 'Không thể tạo sự kiện mới',
            );
        }
    }, [formData, createMutation]);

    const allMembers = membersData?.data ?? [];

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* ── Header ── */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.headerBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Ionicons name="arrow-back" size={22} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Thêm Sự Kiện</Text>
                <TouchableOpacity
                    onPress={handleCreate}
                    style={[
                        styles.saveBtn,
                        createMutation.isPending && styles.saveBtnDisabled,
                    ]}
                    disabled={createMutation.isPending}
                    activeOpacity={0.8}
                >
                    {createMutation.isPending ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="add" size={18} color="#fff" />
                            <Text style={styles.saveBtnText}>Tạo</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* ─── Section: Event Type ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="pricetag-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Phân loại</Text>
                    </View>

                    <EventTypePicker
                        value={formData.eventType}
                        onChange={(t) => updateField('eventType', t)}
                        error={errors.eventType}
                    />
                </View>

                {/* ─── Section: Basic Info ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="document-text-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Thông tin cơ bản</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Tiêu đề *</Text>
                        <TextInput
                            style={[styles.input, errors.title && styles.inputError]}
                            value={formData.title}
                            onChangeText={(v) => updateField('title', v)}
                            placeholder="Nhập tiêu đề sự kiện"
                            placeholderTextColor={COLORS.textMuted}
                            autoFocus
                        />
                        {errors.title && (
                            <Text style={styles.errorText}>{errors.title}</Text>
                        )}
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Mô tả</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={formData.description}
                            onChangeText={(v) => updateField('description', v)}
                            placeholder="Nhập mô tả sự kiện..."
                            placeholderTextColor={COLORS.textMuted}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                {/* ─── Section: Dates ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Ngày tháng</Text>
                    </View>

                    <View style={styles.fieldRow}>
                        <View style={[styles.fieldGroup, styles.fieldHalf]}>
                            <Text style={styles.label}>Ngày sự kiện (DL) *</Text>
                            <TextInput
                                style={[styles.input, errors.eventDate && styles.inputError]}
                                value={formData.eventDate}
                                onChangeText={(v) => updateField('eventDate', v)}
                                placeholder="yyyy-mm-dd"
                                placeholderTextColor={COLORS.textMuted}
                            />
                            {errors.eventDate && (
                                <Text style={styles.errorText}>{errors.eventDate}</Text>
                            )}
                        </View>
                        <View style={[styles.fieldGroup, styles.fieldHalf]}>
                            <Text style={styles.label}>Ngày (ÂL)</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.eventDateLunar}
                                onChangeText={(v) => updateField('eventDateLunar', v)}
                                placeholder="dd/mm âm lịch"
                                placeholderTextColor={COLORS.textMuted}
                            />
                        </View>
                    </View>
                </View>

                {/* ─── Section: Location ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Địa điểm</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <TextInput
                            style={styles.input}
                            value={formData.location}
                            onChangeText={(v) => updateField('location', v)}
                            placeholder="Nhập địa điểm sự kiện"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>
                </View>

                {/* ─── Section: Importance ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="star-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Mức độ</Text>
                    </View>

                    <ImportancePicker
                        value={formData.importance}
                        onChange={(v) => updateField('importance', v)}
                    />
                </View>

                {/* ─── Section: Related Member ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="person-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Thành viên liên quan</Text>
                    </View>

                    <MemberPicker
                        value={formData.memberId}
                        onChange={(id) => updateField('memberId', id)}
                        members={allMembers}
                    />
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </KeyboardAvoidingView>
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
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        letterSpacing: -0.3,
    },
    saveBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    saveBtnDisabled: {
        opacity: 0.6,
    },
    saveBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },

    scrollContent: {
        padding: 16,
    },

    // Section
    section: {
        backgroundColor: COLORS.card,
        borderRadius: 18,
        padding: 20,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 18,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },

    // Field
    fieldGroup: {
        marginBottom: 16,
    },
    fieldRow: {
        flexDirection: 'row',
        gap: 12,
    },
    fieldHalf: {
        flex: 1,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
        marginBottom: 6,
    },
    input: {
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: COLORS.text,
        backgroundColor: '#fafffe',
    },
    inputError: {
        borderColor: COLORS.error,
        backgroundColor: COLORS.errorBg,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    errorText: {
        fontSize: 12,
        color: COLORS.error,
        marginTop: 4,
        fontWeight: '500',
    },

    // Event type picker
    eventTypeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    eventTypeOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        backgroundColor: '#fafffe',
    },
    eventTypeLabel: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },

    // Importance picker
    importanceRow: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 6,
    },
    importanceStar: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    importanceLabel: {
        fontSize: 13,
        fontWeight: '600',
    },

    // Member picker
    pickerTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: '#fafffe',
    },
    pickerValue: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '500',
    },
    pickerPlaceholder: {
        fontSize: 15,
        color: COLORS.textMuted,
    },
    pickerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    pickerDropdown: {
        marginTop: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        backgroundColor: COLORS.card,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
        overflow: 'hidden',
    },
    pickerSearch: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.bg,
    },
    pickerSearchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.text,
        padding: 0,
    },
    pickerList: {
        maxHeight: 200,
    },
    pickerEmpty: {
        padding: 16,
        textAlign: 'center',
        color: COLORS.textMuted,
        fontSize: 14,
    },
    pickerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
    },
    pickerItemActive: {
        backgroundColor: COLORS.primaryBg,
    },
    pickerItemText: {
        fontSize: 14,
        color: COLORS.text,
        fontWeight: '500',
    },
    pickerItemTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    pickerItemSub: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
});
