import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    reactStrictMode: true,
    transpilePackages: ['@repo/shared', '@repo/ui'],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*.digitaloceanspaces.com',
            },
        ],
    },
    experimental: {
        // Enable server actions
    },
};

export default nextConfig;
