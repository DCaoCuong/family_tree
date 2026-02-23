import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth.store';
import { authApi } from '@/lib/api/auth';
import { router } from 'expo-router';

// ─── Validation Schema ──────────────────────────────────────
const registerSchema = z
    .object({
        name: z
            .string()
            .min(1, 'Vui lòng nhập họ tên')
            .min(2, 'Họ tên tối thiểu 2 ký tự'),
        email: z
            .string()
            .min(1, 'Vui lòng nhập email')
            .email('Email không hợp lệ'),
        password: z
            .string()
            .min(1, 'Vui lòng nhập mật khẩu')
            .min(6, 'Mật khẩu tối thiểu 6 ký tự'),
        confirmPassword: z
            .string()
            .min(1, 'Vui lòng xác nhận mật khẩu'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Mật khẩu xác nhận không khớp',
        path: ['confirmPassword'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

// ─── Component ───────────────────────────────────────────────
export default function RegisterScreen() {
    const login = useAuthStore((state) => state.login);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    });

    const onSubmit = async (data: RegisterFormData) => {
        setIsSubmitting(true);
        try {
            await authApi.register({
                name: data.name,
                email: data.email,
                password: data.password,
            });

            // Auto-login after registration
            await login(data.email, data.password);
            router.replace('/(tabs)/family-tree');
        } catch (error: any) {
            const message =
                error.response?.data?.message ||
                'Đăng ký thất bại. Vui lòng thử lại.';
            Alert.alert('Lỗi', message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* ── Header ── */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoIcon}>🌱</Text>
                    </View>
                    <Text style={styles.appName}>Tạo Tài Khoản</Text>
                    <Text style={styles.tagline}>
                        Bắt đầu hành trình kết nối gia đình
                    </Text>
                </View>

                {/* ── Form Card ── */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Đăng Ký</Text>
                    <Text style={styles.cardSubtitle}>
                        Điền thông tin để tạo tài khoản
                    </Text>

                    {/* Name Field */}
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Họ và tên</Text>
                        <Controller
                            control={control}
                            name="name"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput
                                    style={[
                                        styles.input,
                                        errors.name && styles.inputError,
                                    ]}
                                    placeholder="Nguyễn Văn A"
                                    placeholderTextColor="#94a3b8"
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    autoCapitalize="words"
                                    autoComplete="name"
                                    returnKeyType="next"
                                    editable={!isSubmitting}
                                />
                            )}
                        />
                        {errors.name && (
                            <Text style={styles.errorText}>
                                {errors.name.message}
                            </Text>
                        )}
                    </View>

                    {/* Email Field */}
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Email</Text>
                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput
                                    style={[
                                        styles.input,
                                        errors.email && styles.inputError,
                                    ]}
                                    placeholder="example@email.com"
                                    placeholderTextColor="#94a3b8"
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    autoComplete="email"
                                    returnKeyType="next"
                                    editable={!isSubmitting}
                                />
                            )}
                        />
                        {errors.email && (
                            <Text style={styles.errorText}>
                                {errors.email.message}
                            </Text>
                        )}
                    </View>

                    {/* Password Field */}
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Mật khẩu</Text>
                        <View style={styles.passwordContainer}>
                            <Controller
                                control={control}
                                name="password"
                                render={({
                                    field: { onChange, onBlur, value },
                                }) => (
                                    <TextInput
                                        style={[
                                            styles.input,
                                            styles.passwordInput,
                                            errors.password &&
                                            styles.inputError,
                                        ]}
                                        placeholder="Tối thiểu 6 ký tự"
                                        placeholderTextColor="#94a3b8"
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        secureTextEntry={!showPassword}
                                        autoComplete="new-password"
                                        returnKeyType="next"
                                        editable={!isSubmitting}
                                    />
                                )}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowPassword(!showPassword)}
                                hitSlop={{
                                    top: 8,
                                    bottom: 8,
                                    left: 8,
                                    right: 8,
                                }}
                            >
                                <Text style={styles.eyeButtonText}>
                                    {showPassword ? '🙈' : '👁️'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {errors.password && (
                            <Text style={styles.errorText}>
                                {errors.password.message}
                            </Text>
                        )}
                    </View>

                    {/* Confirm Password Field */}
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Xác nhận mật khẩu</Text>
                        <View style={styles.passwordContainer}>
                            <Controller
                                control={control}
                                name="confirmPassword"
                                render={({
                                    field: { onChange, onBlur, value },
                                }) => (
                                    <TextInput
                                        style={[
                                            styles.input,
                                            styles.passwordInput,
                                            errors.confirmPassword &&
                                            styles.inputError,
                                        ]}
                                        placeholder="Nhập lại mật khẩu"
                                        placeholderTextColor="#94a3b8"
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        secureTextEntry={!showConfirmPassword}
                                        autoComplete="new-password"
                                        returnKeyType="done"
                                        editable={!isSubmitting}
                                    />
                                )}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                hitSlop={{
                                    top: 8,
                                    bottom: 8,
                                    left: 8,
                                    right: 8,
                                }}
                            >
                                <Text style={styles.eyeButtonText}>
                                    {showConfirmPassword ? '🙈' : '👁️'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {errors.confirmPassword && (
                            <Text style={styles.errorText}>
                                {errors.confirmPassword.message}
                            </Text>
                        )}
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            isSubmitting && styles.submitButtonDisabled,
                        ]}
                        onPress={handleSubmit(onSubmit)}
                        disabled={isSubmitting}
                        activeOpacity={0.85}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator color="#ffffff" size="small" />
                        ) : (
                            <Text style={styles.submitButtonText}>
                                Tạo Tài Khoản
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>hoặc</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Login Link */}
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => router.back()}
                        disabled={isSubmitting}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.secondaryButtonText}>
                            Đã có tài khoản?{' '}
                            <Text style={styles.linkText}>Đăng nhập</Text>
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Spacer at bottom for safe area */}
                <View style={{ height: 20 }} />
            </ScrollView>
        </KeyboardAvoidingView>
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
    borderFocus: '#22c55e',
    error: '#dc2626',
    errorBg: '#fef2f2',
    white: '#ffffff',
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingBottom: 40,
    },

    // Header
    header: {
        alignItems: 'center',
        paddingTop: 48,
        paddingBottom: 24,
    },
    logoContainer: {
        width: 72,
        height: 72,
        borderRadius: 20,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    logoIcon: {
        fontSize: 36,
    },
    appName: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.primaryDark,
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 4,
        letterSpacing: 0.2,
    },

    // Card
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 4,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 24,
    },

    // Fields
    fieldContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 6,
    },
    input: {
        backgroundColor: '#f8fafc',
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
    },
    inputError: {
        borderColor: COLORS.error,
        backgroundColor: COLORS.errorBg,
    },
    passwordContainer: {
        position: 'relative',
    },
    passwordInput: {
        paddingRight: 52,
    },
    eyeButton: {
        position: 'absolute',
        right: 14,
        top: 14,
    },
    eyeButtonText: {
        fontSize: 20,
    },
    errorText: {
        fontSize: 12,
        color: COLORS.error,
        marginTop: 4,
        marginLeft: 4,
    },

    // Submit
    submitButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
        marginTop: 8,
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
    submitButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.3,
    },

    // Divider
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        paddingHorizontal: 12,
        fontSize: 13,
        color: COLORS.textMuted,
    },

    // Secondary Button
    secondaryButton: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    secondaryButtonText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    linkText: {
        color: COLORS.primary,
        fontWeight: '700',
    },
});
