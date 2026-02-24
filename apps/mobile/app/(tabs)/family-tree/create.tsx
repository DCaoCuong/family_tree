/**
 * Create New Member screen — `/family-tree/create`.
 *
 * Full-featured form for adding a new family member.
 * Uses the useCreateMember mutation hook and reuses the same UI patterns as the edit screen.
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
import type { Gender, CreateMemberDto, FamilyMemberDto } from '@repo/shared/types';

import { useCreateMember, useFamilyMembers } from '@/lib/hooks/useApi';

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
    male: '#2563eb',
    maleBg: '#dbeafe',
    female: '#db2777',
    femaleBg: '#fce7f3',
    other: '#7c3aed',
    otherBg: '#ede9fe',
    disabled: '#cbd5e1',
};

// ─── Validation helpers ─────────────────────────────────────
function validateForm(data: FormData): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!data.fullName || data.fullName.trim().length < 2) {
        errors.fullName = 'Họ và tên phải có ít nhất 2 ký tự';
    }
    if (!data.gender) {
        errors.gender = 'Vui lòng chọn giới tính';
    }
    if (data.generation === undefined || data.generation === null || isNaN(data.generation)) {
        errors.generation = 'Vui lòng nhập đời (thế hệ)';
    }
    return errors;
}

interface FormData {
    fullName: string;
    birthName: string;
    alias: string;
    posthumousName: string;
    gender: Gender;
    generation: number;
    birthDate: string;
    birthDateLunar: string;
    birthPlace: string;
    currentPlace: string;
    occupation: string;
    biography: string;
    fatherId: string;
    motherId: string;
}

// ─── Gender Picker ──────────────────────────────────────────
function GenderPicker({
    value,
    onChange,
    error,
}: {
    value: Gender;
    onChange: (g: Gender) => void;
    error?: string;
}) {
    const genders: { key: Gender; label: string; icon: string; bg: string; fg: string }[] = [
        { key: 'MALE', label: 'Nam', icon: 'male', bg: COLORS.maleBg, fg: COLORS.male },
        { key: 'FEMALE', label: 'Nữ', icon: 'female', bg: COLORS.femaleBg, fg: COLORS.female },
        { key: 'OTHER', label: 'Khác', icon: 'transgender', bg: COLORS.otherBg, fg: COLORS.other },
    ];

    return (
        <View>
            <Text style={styles.label}>Giới tính *</Text>
            <View style={styles.genderRow}>
                {genders.map((g) => {
                    const isActive = value === g.key;
                    return (
                        <TouchableOpacity
                            key={g.key}
                            onPress={() => onChange(g.key)}
                            style={[
                                styles.genderOption,
                                isActive && { backgroundColor: g.bg, borderColor: g.fg },
                            ]}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={g.icon as any}
                                size={18}
                                color={isActive ? g.fg : COLORS.textMuted}
                            />
                            <Text
                                style={[
                                    styles.genderLabel,
                                    isActive && { color: g.fg, fontWeight: '700' },
                                ]}
                            >
                                {g.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

// ─── Member Picker ──────────────────────────────────────────
function MemberPicker({
    label,
    value,
    onChange,
    members,
}: {
    label: string;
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
            <Text style={styles.label}>{label}</Text>
            <TouchableOpacity
                style={styles.pickerTrigger}
                onPress={() => setShowPicker(!showPicker)}
                activeOpacity={0.7}
            >
                <Text style={selectedMember ? styles.pickerValue : styles.pickerPlaceholder}>
                    {selectedMember ? selectedMember.fullName : `Chọn ${label.toLowerCase()}`}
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
export default function MemberCreateScreen() {
    const { data: membersData } = useFamilyMembers({ limit: 500 });
    const createMutation = useCreateMember();

    const [formData, setFormData] = useState<FormData>({
        fullName: '',
        birthName: '',
        alias: '',
        posthumousName: '',
        gender: 'MALE',
        generation: 1,
        birthDate: '',
        birthDateLunar: '',
        birthPlace: '',
        currentPlace: '',
        occupation: '',
        biography: '',
        fatherId: '',
        motherId: '',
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

        const payload: CreateMemberDto = {
            fullName: formData.fullName.trim(),
            gender: formData.gender,
            generation: Number(formData.generation),
        };

        if (formData.birthName.trim()) payload.birthName = formData.birthName.trim();
        if (formData.alias.trim()) payload.alias = formData.alias.trim();
        if (formData.posthumousName.trim()) payload.posthumousName = formData.posthumousName.trim();
        if (formData.birthDate.trim()) payload.birthDate = formData.birthDate.trim();
        if (formData.birthDateLunar.trim()) payload.birthDateLunar = formData.birthDateLunar.trim();
        if (formData.birthPlace.trim()) payload.birthPlace = formData.birthPlace.trim();
        if (formData.occupation.trim()) payload.occupation = formData.occupation.trim();
        if (formData.biography.trim()) payload.biography = formData.biography.trim();
        if (formData.fatherId) payload.fatherId = formData.fatherId;
        if (formData.motherId) payload.motherId = formData.motherId;

        try {
            const newMember = await createMutation.mutateAsync(payload);
            Alert.alert('Thành công', 'Đã thêm thành viên mới', [
                {
                    text: 'Xem chi tiết',
                    onPress: () => {
                        router.back();
                        // Navigate to the newly created member
                        setTimeout(() => {
                            router.push(`/(tabs)/family-tree/${newMember.id}`);
                        }, 300);
                    },
                },
                {
                    text: 'Quay lại',
                    onPress: () => router.back(),
                },
            ]);
        } catch (e: any) {
            Alert.alert(
                'Lỗi',
                e?.response?.data?.message ?? 'Không thể tạo thành viên mới',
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
                <Text style={styles.headerTitle}>Thêm Thành Viên</Text>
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
                {/* ─── Section: Basic Info ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="person-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Thông tin cơ bản</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Họ và tên *</Text>
                        <TextInput
                            style={[styles.input, errors.fullName && styles.inputError]}
                            value={formData.fullName}
                            onChangeText={(v) => updateField('fullName', v)}
                            placeholder="Nhập họ và tên"
                            placeholderTextColor={COLORS.textMuted}
                            autoFocus
                        />
                        {errors.fullName && (
                            <Text style={styles.errorText}>{errors.fullName}</Text>
                        )}
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Tên húy</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.birthName}
                            onChangeText={(v) => updateField('birthName', v)}
                            placeholder="Nhập tên húy (tên khai sinh)"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Bí danh / Tên tự</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.alias}
                            onChangeText={(v) => updateField('alias', v)}
                            placeholder="Nhập bí danh"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Thụy hiệu (Tên sau khi mất)</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.posthumousName}
                            onChangeText={(v) => updateField('posthumousName', v)}
                            placeholder="Nhập thụy hiệu"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>

                    <GenderPicker
                        value={formData.gender}
                        onChange={(g) => updateField('gender', g)}
                        error={errors.gender}
                    />

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Đời (thế hệ) *</Text>
                        <TextInput
                            style={[styles.input, styles.inputShort, errors.generation && styles.inputError]}
                            value={String(formData.generation)}
                            onChangeText={(v) =>
                                updateField('generation', parseInt(v, 10) || 0)
                            }
                            placeholder="1"
                            placeholderTextColor={COLORS.textMuted}
                            keyboardType="number-pad"
                        />
                        {errors.generation && (
                            <Text style={styles.errorText}>{errors.generation}</Text>
                        )}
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
                            <Text style={styles.label}>Ngày sinh (DL)</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.birthDate}
                                onChangeText={(v) => updateField('birthDate', v)}
                                placeholder="dd/mm/yyyy"
                                placeholderTextColor={COLORS.textMuted}
                            />
                        </View>
                        <View style={[styles.fieldGroup, styles.fieldHalf]}>
                            <Text style={styles.label}>Ngày sinh (ÂL)</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.birthDateLunar}
                                onChangeText={(v) => updateField('birthDateLunar', v)}
                                placeholder="dd/mm âm lịch"
                                placeholderTextColor={COLORS.textMuted}
                            />
                        </View>
                    </View>
                </View>

                {/* ─── Section: Location & Occupation ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Nơi ở & Nghề nghiệp</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Nơi sinh</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.birthPlace}
                            onChangeText={(v) => updateField('birthPlace', v)}
                            placeholder="Nhập nơi sinh"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Nơi ở hiện tại</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.currentPlace}
                            onChangeText={(v) => updateField('currentPlace', v)}
                            placeholder="Nhập nơi ở hiện tại"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Nghề nghiệp</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.occupation}
                            onChangeText={(v) => updateField('occupation', v)}
                            placeholder="Nhập nghề nghiệp"
                            placeholderTextColor={COLORS.textMuted}
                        />
                    </View>
                </View>

                {/* ─── Section: Biography ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="book-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Tiểu sử</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={formData.biography}
                            onChangeText={(v) => updateField('biography', v)}
                            placeholder="Nhập tiểu sử..."
                            placeholderTextColor={COLORS.textMuted}
                            multiline
                            numberOfLines={5}
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                {/* ─── Section: Relationships ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="people-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Quan hệ gia đình</Text>
                    </View>

                    <MemberPicker
                        label="Cha"
                        value={formData.fatherId}
                        onChange={(id) => updateField('fatherId', id)}
                        members={allMembers}
                    />

                    <MemberPicker
                        label="Mẹ"
                        value={formData.motherId}
                        onChange={(id) => updateField('motherId', id)}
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
    inputShort: {
        width: 100,
    },
    inputError: {
        borderColor: COLORS.error,
        backgroundColor: COLORS.errorBg,
    },
    textArea: {
        minHeight: 120,
        textAlignVertical: 'top',
    },
    errorText: {
        fontSize: 12,
        color: COLORS.error,
        marginTop: 4,
        fontWeight: '500',
    },

    // Gender picker
    genderRow: {
        flexDirection: 'row',
        gap: 10,
    },
    genderOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        backgroundColor: '#fafffe',
    },
    genderLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontWeight: '500',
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
