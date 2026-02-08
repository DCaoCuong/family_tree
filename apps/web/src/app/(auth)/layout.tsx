import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: {
        default: 'Đăng nhập',
        template: '%s | Gia Phả',
    },
    description: 'Đăng nhập vào tài khoản Gia Phả của bạn',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl"></div>
            </div>

            {/* Auth card container */}
            <div className="relative z-10 w-full max-w-md px-4">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">🏠 Gia Phả</h1>
                        <p className="text-gray-400 text-sm">
                            Nền tảng Quản lý Gia phả Việt Nam
                        </p>
                    </div>

                    {children}
                </div>

                {/* Footer links */}
                <div className="text-center mt-6 text-gray-500 text-sm">
                    <p>
                        © 2026 Gia Phả. Bảo tồn và phát huy giá trị truyền thống gia tộc.
                    </p>
                </div>
            </div>
        </div>
    );
}
