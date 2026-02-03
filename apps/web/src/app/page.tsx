export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-24">
            <h1 className="text-4xl font-bold mb-4">🏠 Gia Phả</h1>
            <p className="text-xl text-gray-600 mb-8">
                Nền tảng Quản lý Gia phả Việt Nam
            </p>
            <div className="flex gap-4">
                <a
                    href="/login"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    Đăng nhập
                </a>
                <a
                    href="/register"
                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                    Đăng ký
                </a>
            </div>
        </main>
    );
}
