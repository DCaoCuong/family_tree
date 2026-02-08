'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, Mail, Lock, User, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';

const registerSchema = z
    .object({
        firstName: z.string().min(1, 'Vui lòng nhập họ'),
        lastName: z.string().min(1, 'Vui lòng nhập tên'),
        email: z.string().email('Email không hợp lệ'),
        password: z
            .string()
            .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
            .regex(/[A-Z]/, 'Mật khẩu phải chứa ít nhất 1 chữ hoa')
            .regex(/[a-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ thường')
            .regex(/[0-9]/, 'Mật khẩu phải chứa ít nhất 1 số'),
        confirmPassword: z.string(),
        acceptTerms: z.boolean().refine((val) => val === true, {
            message: 'Bạn phải đồng ý với điều khoản sử dụng',
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Mật khẩu xác nhận không khớp',
        path: ['confirmPassword'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const router = useRouter();
    const { register: registerUser, isLoading, error, clearError } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            acceptTerms: false,
        },
    });

    const password = watch('password', '');

    // Password strength indicators
    const passwordChecks = [
        { label: 'Ít nhất 8 ký tự', valid: password.length >= 8 },
        { label: 'Có chữ hoa', valid: /[A-Z]/.test(password) },
        { label: 'Có chữ thường', valid: /[a-z]/.test(password) },
        { label: 'Có số', valid: /[0-9]/.test(password) },
    ];

    const onSubmit = async (data: RegisterFormData) => {
        clearError();
        try {
            await registerUser({
                email: data.email,
                password: data.password,
                firstName: data.firstName,
                lastName: data.lastName,
            });
            router.push('/');
        } catch {
            // Error is handled by the store
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
                <h2 className="text-xl font-semibold text-white mb-1">Tạo tài khoản</h2>
                <p className="text-gray-400 text-sm">
                    Bắt đầu xây dựng gia phả của bạn
                </p>
            </div>

            {/* Error Alert */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-sm">
                    {error}
                </div>
            )}

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-300">
                        Họ
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User className="h-5 w-5 text-gray-500" />
                        </div>
                        <input
                            {...register('firstName')}
                            type="text"
                            id="firstName"
                            placeholder="Nguyễn"
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                    </div>
                    {errors.firstName && (
                        <p className="text-red-400 text-xs">{errors.firstName.message}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-300">
                        Tên
                    </label>
                    <input
                        {...register('lastName')}
                        type="text"
                        id="lastName"
                        placeholder="Văn A"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    {errors.lastName && (
                        <p className="text-red-400 text-xs">{errors.lastName.message}</p>
                    )}
                </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                    Email
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                        {...register('email')}
                        type="email"
                        id="email"
                        placeholder="email@example.com"
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                </div>
                {errors.email && (
                    <p className="text-red-400 text-sm">{errors.email.message}</p>
                )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                    Mật khẩu
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                        {...register('password')}
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        placeholder="••••••••"
                        className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                    >
                        {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                        ) : (
                            <Eye className="h-5 w-5" />
                        )}
                    </button>
                </div>

                {/* Password Strength */}
                {password && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        {passwordChecks.map((check, index) => (
                            <div
                                key={index}
                                className={`flex items-center gap-1 text-xs ${check.valid ? 'text-emerald-400' : 'text-gray-500'
                                    }`}
                            >
                                <CheckCircle className="h-3 w-3" />
                                <span>{check.label}</span>
                            </div>
                        ))}
                    </div>
                )}
                {errors.password && (
                    <p className="text-red-400 text-sm">{errors.password.message}</p>
                )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">
                    Xác nhận mật khẩu
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                        {...register('confirmPassword')}
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        placeholder="••••••••"
                        className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                    >
                        {showConfirmPassword ? (
                            <EyeOff className="h-5 w-5" />
                        ) : (
                            <Eye className="h-5 w-5" />
                        )}
                    </button>
                </div>
                {errors.confirmPassword && (
                    <p className="text-red-400 text-sm">{errors.confirmPassword.message}</p>
                )}
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-3">
                <input
                    {...register('acceptTerms')}
                    type="checkbox"
                    id="acceptTerms"
                    className="mt-1 h-4 w-4 rounded border-gray-600 bg-white/5 text-blue-500 focus:ring-blue-500 focus:ring-offset-0"
                />
                <label htmlFor="acceptTerms" className="text-sm text-gray-400">
                    Tôi đồng ý với{' '}
                    <Link href="/terms" className="text-blue-400 hover:text-blue-300">
                        Điều khoản sử dụng
                    </Link>{' '}
                    và{' '}
                    <Link href="/privacy" className="text-blue-400 hover:text-blue-300">
                        Chính sách bảo mật
                    </Link>
                </label>
            </div>
            {errors.acceptTerms && (
                <p className="text-red-400 text-sm -mt-3">{errors.acceptTerms.message}</p>
            )}

            {/* Submit Button */}
            <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/25"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Đang tạo tài khoản...
                    </>
                ) : (
                    'Tạo tài khoản'
                )}
            </button>

            {/* Login Link */}
            <p className="text-center text-gray-400 text-sm">
                Đã có tài khoản?{' '}
                <Link
                    href="/login"
                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                >
                    Đăng nhập
                </Link>
            </p>
        </form>
    );
}
