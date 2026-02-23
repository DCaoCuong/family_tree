/**
 * Create Album screen — `/(tabs)/albums/create`.
 *
 * Form to create a new photo album with title,
 * description, and visibility settings.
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
import type { Visibility } from '@repo/shared/types';

import { useCreateAlbum } from '@/lib/hooks/useApi';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    primaryBg: '#eef2ff',
    card: '#ffffff',
    bg: '#f5f3ff',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    borderFocus: '#6366f1',
    error: '#dc2626',
    errorBg: '#fef2f2',
    disabled: '#cbd5e1',
};

// ─── Visibility options ─────────────────────────────────────
const VISIBILITY_OPTIONS: {
    key: Visibility;
    label: string;
    description: string;
    icon: string;
    color: string;
    bg: string;
}[] = [
        {
            key: 'FAMILY',
            label: 'Gia đình',
            description: 'Tất cả thành viên gia đình có thể xem',
            icon: 'people-outline',
            color: '#2563eb',
            bg: '#dbeafe',
        },
        {
            key: 'BRANCH',
            label: 'Chi nhánh',
            description: 'Chỉ thành viên cùng chi nhánh',
            icon: 'git-branch-outline',
            color: '#d97706',
            bg: '#fef3c7',
        },
        {
            key: 'PUBLIC',
            label: 'Công khai',
            description: 'Mọi người đều có thể xem',
            icon: 'globe-outline',
            color: '#059669',
            bg: '#d1fae5',
        },
        {
            key: 'PRIVATE',
            label: 'Riêng tư',
            description: 'Chỉ mình bạn có thể xem',
            icon: 'lock-closed-outline',
            color: '#6b7280',
            bg: '#f3f4f6',
        },
    ];

// ─── Form data ──────────────────────────────────────────────
interface FormData {
    title: string;
    description: string;
    visibility: Visibility;
}

// ─── Validation ─────────────────────────────────────────────
function validateForm(data: FormData): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!data.title || data.title.trim().length < 2) {
        errors.title = 'Tên album phải có ít nhất 2 ký tự';
    }
    if (data.title.trim().length > 100) {
        errors.title = 'Tên album không được quá 100 ký tự';
    }
    return errors;
}

// ─── Component ──────────────────────────────────────────────
export default function CreateAlbumScreen() {
    const createMutation = useCreateAlbum();

    const [formData, setFormData] = useState<FormData>({
        title: '',
        description: '',
        visibility: 'FAMILY',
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

        const payload = {
            title: formData.title.trim(),
            visibility: formData.visibility,
            ...(formData.description.trim() ? { description: formData.description.trim() } : {}),
        };

        try {
            const result = await createMutation.mutateAsync(payload);
            Alert.alert('Thành công', 'Đã tạo album mới', [
                {
                    text: 'Mở album',
                    onPress: () => {
                        router.back();
                        setTimeout(() => {
                            router.push(`/(tabs)/albums/${result.id}`);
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
                e?.response?.data?.message ?? 'Không thể tạo album mới',
            );
        }
    }, [formData, createMutation]);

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
                <Text style={styles.headerTitle}>Tạo Album Mới</Text>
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
                        <Ionicons name="albums-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Thông tin album</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Tên album *</Text>
                        <TextInput
                            style={[styles.input, errors.title && styles.inputError]}
                            value={formData.title}
                            onChangeText={(v) => updateField('title', v)}
                            placeholder="Nhập tên album"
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
                            placeholder="Mô tả ngắn về album..."
                            placeholderTextColor={COLORS.textMuted}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                {/* ─── Section: Visibility ─── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="eye-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.sectionTitle}>Quyền xem</Text>
                    </View>

                    <View style={styles.visGrid}>
                        {VISIBILITY_OPTIONS.map((opt) => {
                            const isActive = formData.visibility === opt.key;
                            return (
                                <TouchableOpacity
                                    key={opt.key}
                                    onPress={() => updateField('visibility', opt.key)}
                                    style={[
                                        styles.visCard,
                                        isActive && {
                                            backgroundColor: opt.bg,
                                            borderColor: opt.color,
                                        },
                                    ]}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.visCardTop}>
                                        <View style={[
                                            styles.visIconCircle,
                                            { backgroundColor: isActive ? opt.bg : '#f1f5f9' },
                                        ]}>
                                            <Ionicons
                                                name={opt.icon as any}
                                                size={20}
                                                color={isActive ? opt.color : COLORS.textMuted}
                                            />
                                        </View>
                                        {isActive && (
                                            <Ionicons name="checkmark-circle" size={20} color={opt.color} />
                                        )}
                                    </View>
                                    <Text style={[
                                        styles.visLabel,
                                        isActive && { color: opt.color, fontWeight: '700' },
                                    ]}>
                                        {opt.label}
                                    </Text>
                                    <Text style={styles.visDesc} numberOfLines={2}>
                                        {opt.description}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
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
        backgroundColor: '#fafaff',
    },
    inputError: {
        borderColor: COLORS.error,
        backgroundColor: COLORS.errorBg,
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    errorText: {
        fontSize: 12,
        color: COLORS.error,
        marginTop: 4,
        fontWeight: '500',
    },

    // Visibility grid
    visGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    visCard: {
        width: '48%' as any,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: 14,
        padding: 14,
        backgroundColor: '#fafaff',
    },
    visCardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    visIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    visLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    visDesc: {
        fontSize: 11,
        color: COLORS.textMuted,
        lineHeight: 15,
    },
});
