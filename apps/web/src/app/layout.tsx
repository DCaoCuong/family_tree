import type { Metadata } from 'next';
import { QueryProvider } from '@/components/providers/query-provider';
import './globals.css';

export const metadata: Metadata = {
    title: {
        default: 'Gia Phả - Nền tảng Quản lý Gia phả Việt Nam',
        template: '%s | Gia Phả',
    },
    description: 'Số hóa và quản lý gia phả cho các dòng họ Việt Nam. Lưu trữ lịch sử, truyền thống, và kỷ niệm gia đình.',
    keywords: ['gia phả', 'dòng họ', 'phả hệ', 'gia đình việt nam', 'family tree'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="vi">
            <body>
                <QueryProvider>
                    {children}
                </QueryProvider>
            </body>
        </html>
    );
}
