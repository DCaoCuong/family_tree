/**
 * Media Grid Component
 * Responsive grid display for media items
 */

'use client';

import { Image as ImageIcon, Trash2 } from 'lucide-react';
import type { MediaDto } from '@/lib/api/albums';

// ============================================
// Component Props
// ============================================

interface MediaGridProps {
    media: MediaDto[];
    onMediaClick?: (media: MediaDto, index: number) => void;
    onDelete?: (mediaId: string) => void;
    isLoading?: boolean;
}

export function MediaGrid({ media, onMediaClick, onDelete, isLoading = false }: MediaGridProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (media.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
                <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Chưa có ảnh nào trong album</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {media.map((item, index) => (
                <div
                    key={item.id}
                    className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group cursor-pointer"
                    onClick={() => onMediaClick?.(item, index)}
                >
                    <img
                        src={item.thumbnailUrl || item.url}
                        alt={item.caption || 'Media'}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />

                    {/* Caption */}
                    {item.caption && (
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                            <p className="text-white text-xs line-clamp-2">{item.caption}</p>
                        </div>
                    )}

                    {/* Delete Button */}
                    {onDelete && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Bạn có chắc chắn muốn xóa ảnh này?')) {
                                    onDelete(item.id);
                                }
                            }}
                            className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-700 transition-all"
                            title="Xóa ảnh"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            ))}
        </div>
    );
}
