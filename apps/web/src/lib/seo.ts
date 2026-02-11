/**
 * SEO Utilities
 * Helper functions for generating metadata
 */

import type { Metadata } from 'next';

// ============================================
// Types
// ============================================

interface GenerateMetadataParams {
    title: string;
    description: string;
    path?: string;
    image?: string;
    type?: 'website' | 'article';
}

// ============================================
// Constants
// ============================================

const SITE_NAME = 'Gia Phả';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const DEFAULT_IMAGE = '/images/og-default.png'; // TODO: Add default OG image

// ============================================
// Helper Functions
// ============================================

/**
 * Generate page metadata with SEO optimization
 */
export function generatePageMetadata({
    title,
    description,
    path = '',
    image = DEFAULT_IMAGE,
    type = 'website',
}: GenerateMetadataParams): Metadata {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    const url = `${SITE_URL}${path}`;
    const imageUrl = image.startsWith('http') ? image : `${SITE_URL}${image}`;

    return {
        title: fullTitle,
        description,
        openGraph: {
            title: fullTitle,
            description,
            url,
            siteName: SITE_NAME,
            images: [
                {
                    url: imageUrl,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
            locale: 'vi_VN',
            type,
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description,
            images: [imageUrl],
        },
        alternates: {
            canonical: url,
        },
    };
}

/**
 * Generate metadata for a list/index page
 */
export function generateListPageMetadata(
    pageTitle: string,
    pageDescription: string,
    path?: string
): Metadata {
    return generatePageMetadata({
        title: pageTitle,
        description: pageDescription,
        path,
        type: 'website',
    });
}

/**
 * Generate metadata for a detail page (article, post, etc.)
 */
export function generateDetailPageMetadata({
    title,
    description,
    path,
    image,
}: {
    title: string;
    description: string;
    path?: string;
    image?: string;
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
}): Metadata {
    return generatePageMetadata({
        title,
        description,
        path,
        image,
        type: 'article',
    });
}

/**
 * Truncate text to a specific length for meta descriptions
 */
export function truncateForMeta(text: string, maxLength: number = 160): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}
