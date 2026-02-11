/**
 * Search Result Card Component
 * Displays search results for different entity types
 */

'use client';

import { useRouter } from 'next/navigation';
import { User, Calendar, FileText, Image as ImageIcon, Sparkles } from 'lucide-react';

// ============================================
// Types
// ============================================

export type SearchResultType = 'member' | 'event' | 'tradition' | 'post' | 'album';

export interface SearchResult {
    id: string;
    type: SearchResultType;
    title: string;
    description?: string;
    metadata?: string;
    path: string;
}

// ============================================
// Component Props
// ============================================

interface SearchResultCardProps {
    result: SearchResult;
}

// ============================================
// Helper Functions
// ============================================

const getIconByType = (type: SearchResultType) => {
    switch (type) {
        case 'member':
            return <User className="w-5 h-5" />;
        case 'event':
            return <Calendar className="w-5 h-5" />;
        case 'tradition':
            return <Sparkles className="w-5 h-5" />;
        case 'post':
            return <FileText className="w-5 h-5" />;
        case 'album':
            return <ImageIcon className="w-5 h-5" />;
    }
};

const getTypeLabel = (type: SearchResultType) => {
    switch (type) {
        case 'member':
            return 'Thành viên';
        case 'event':
            return 'Sự kiện';
        case 'tradition':
            return 'Truyền thống';
        case 'post':
            return 'Bài viết';
        case 'album':
            return 'Album';
    }
};

const getTypeBgColor = (type: SearchResultType) => {
    switch (type) {
        case 'member':
            return 'bg-blue-100 text-blue-700';
        case 'event':
            return 'bg-green-100 text-green-700';
        case 'tradition':
            return 'bg-purple-100 text-purple-700';
        case 'post':
            return 'bg-orange-100 text-orange-700';
        case 'album':
            return 'bg-pink-100 text-pink-700';
    }
};

// ============================================
// Component
// ============================================

export function SearchResultCard({ result }: SearchResultCardProps) {
    const router = useRouter();

    const handleClick = () => {
        router.push(result.path);
    };

    return (
        <div
            onClick={handleClick}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer"
        >
            {/* Header */}
            <div className="flex items-start gap-3 mb-2">
                {/* Icon */}
                <div className={`p-2 rounded-lg ${getTypeBgColor(result.type)}`}>
                    {getIconByType(result.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Type Badge */}
                    <div className="mb-1">
                        <span className="text-xs font-medium text-gray-500 uppercase">
                            {getTypeLabel(result.type)}
                        </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-1">
                        {result.title}
                    </h3>

                    {/* Description */}
                    {result.description && (
                        <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                            {result.description}
                        </p>
                    )}

                    {/* Metadata */}
                    {result.metadata && (
                        <p className="text-xs text-gray-500">{result.metadata}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
