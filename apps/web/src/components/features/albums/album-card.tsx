/**
 * Album Card Component
 * Card display for album grid
 */

'use client';

import Link from 'next/link';
import { Edit2, Trash2, Image } from 'lucide-react';
import type { AlbumDto } from '@/lib/api/albums';

// ============================================
// Component Props
// ============================================

interface AlbumCardProps {
    album: AlbumDto;
    onEdit?: (album: AlbumDto) => void;
    onDelete?: (albumId: string) => void;
}

export function AlbumCard({ album, onEdit, onDelete }: AlbumCardProps) {
    const coverImageUrl = album.coverImage?.thumbnailUrl || album.coverImage?.url;
    const mediaCount = album.mediaCount || 0;

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow group">
            {/* Cover Image */}
            <Link href={`/albums/${album.id}`} className="block relative aspect-video bg-gray-100">
                {coverImageUrl ? (
                    <img
                        src={coverImageUrl}
                        alt={album.title}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Image className="w-12 h-12 text-gray-300" />
                    </div>
                )}

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </Link>

            {/* Content */}
            <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                    <Link href={`/albums/${album.id}`} className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                            {album.title}
                        </h3>
                    </Link>

                    {/* Actions */}
                    {(onEdit || onDelete) && (
                        <div className="flex gap-1 ml-2">
                            {onEdit && (
                                <button
                                    onClick={() => onEdit(album)}
                                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                    title="Chỉnh sửa"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                            )}
                            {onDelete && (
                                <button
                                    onClick={() => {
                                        if (confirm('Bạn có chắc chắn muốn xóa album này?')) {
                                            onDelete(album.id);
                                        }
                                    }}
                                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                    title="Xóa"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Description */}
                {album.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {album.description}
                    </p>
                )}

                {/* Media Count */}
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Image className="w-4 h-4" />
                    <span>{mediaCount} ảnh</span>
                </div>
            </div>
        </div>
    );
}
