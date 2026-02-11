/**
 * Album Detail Page
 * Display single album with media gallery
 */

'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Edit2, Upload } from 'lucide-react';
import { MediaGrid } from '@/components/features/media/media-grid';
import { Lightbox } from '@/components/features/media/lightbox';
import { AlbumDialog } from '@/components/features/albums/album-dialog';
import { useAlbum } from '@/hooks/use-albums';
import { useDeleteMedia } from '@/hooks/use-media';
import type { MediaDto } from '@/lib/api/albums';

export default function AlbumDetailPage() {
    const params = useParams();
    const router = useRouter();
    const albumId = params.albumId as string;

    // State
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    // Hooks
    const { album, isLoading, error, refetch } = useAlbum(albumId);
    const { deleteMedia } = useDeleteMedia();

    // Handlers
    const handleMediaClick = (media: MediaDto, index: number) => {
        setLightboxIndex(index);
        setLightboxOpen(true);
    };

    const handleDeleteMedia = async (mediaId: string) => {
        try {
            await deleteMedia(mediaId);
            refetch();
        } catch (error) {
            console.error('Failed to delete media:', error);
        }
    };

    const handleEditAlbum = () => {
        setIsEditDialogOpen(true);
    };

    const handleUpload = () => {
        // TODO: Implement upload functionality
        alert('Chức năng upload đang được phát triển');
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error || !album) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <p className="text-red-600 mb-4">Không thể tải album</p>
                    <button
                        onClick={() => router.back()}
                        className="text-blue-600 hover:text-blue-700"
                    >
                        Quay lại
                    </button>
                </div>
            </div>
        );
    }

    const media = album.media || [];

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Quay lại
                    </button>

                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{album.title}</h1>
                            {album.description && (
                                <p className="text-gray-600">{album.description}</p>
                            )}
                            <p className="text-sm text-gray-500 mt-2">
                                {media.length} ảnh
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={handleEditAlbum}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <Edit2 className="w-4 h-4" />
                                Chỉnh sửa
                            </button>
                            <button
                                onClick={handleUpload}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <Upload className="w-4 h-4" />
                                Tải ảnh lên
                            </button>
                        </div>
                    </div>
                </div>

                {/* Media Grid */}
                <div className="bg-white rounded-lg p-6">
                    <MediaGrid
                        media={media}
                        onMediaClick={handleMediaClick}
                        onDelete={handleDeleteMedia}
                        isLoading={false}
                    />
                </div>
            </div>

            {/* Lightbox */}
            <Lightbox
                media={media}
                initialIndex={lightboxIndex}
                isOpen={lightboxOpen}
                onClose={() => setLightboxOpen(false)}
            />

            {/* Edit Dialog */}
            <AlbumDialog
                isOpen={isEditDialogOpen}
                onClose={() => setIsEditDialogOpen(false)}
                onSuccess={refetch}
                initialData={album}
                mode="edit"
                albumId={album.id}
            />
        </div>
    );
}
