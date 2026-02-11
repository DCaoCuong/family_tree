/**
 * Albums Page
 * Main page for displaying and managing albums
 */

import type { Metadata } from 'next';
import { generateListPageMetadata } from '@/lib/seo';

export const metadata: Metadata = generateListPageMetadata(
    'Album ảnh',
    'Quản lý và chia sẻ kỷ niệm gia đình',
    '/albums'
);

'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AlbumCard } from '@/components/features/albums/album-card';
import { AlbumDialog } from '@/components/features/albums/album-dialog';
import { useAlbums, useDeleteAlbum } from '@/hooks/use-albums';
import type { AlbumDto } from '@/lib/api/albums';

export default function AlbumsPage() {
    // State
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingAlbum, setEditingAlbum] = useState<AlbumDto | null>(null);

    // Hooks
    const { albums, isLoading, error, refetch } = useAlbums();
    const { deleteAlbum } = useDeleteAlbum();

    // Handlers
    const handleCreateNew = () => {
        setEditingAlbum(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (album: AlbumDto) => {
        setEditingAlbum(album);
        setIsDialogOpen(true);
    };

    const handleDelete = async (albumId: string) => {
        try {
            await deleteAlbum(albumId);
            refetch();
        } catch (error) {
            console.error('Failed to delete album:', error);
        }
    };

    const handleDialogClose = () => {
        setIsDialogOpen(false);
        setEditingAlbum(null);
    };

    const handleSuccess = () => {
        refetch();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Album ảnh</h1>
                        <p className="text-gray-600 mt-1">Quản lý và chia sẻ kỷ niệm gia đình</p>
                    </div>
                    <button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Tạo album
                    </button>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-800">Lỗi: {error.message}</p>
                    </div>
                )}

                {/* Loading State */}
                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && albums.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg">
                        <p className="text-gray-500">Chưa có album nào</p>
                        <button
                            onClick={handleCreateNew}
                            className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Tạo album đầu tiên
                        </button>
                    </div>
                )}

                {/* Albums Grid */}
                {!isLoading && albums.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {albums.map((album) => (
                            <AlbumCard
                                key={album.id}
                                album={album}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Album Dialog */}
            <AlbumDialog
                isOpen={isDialogOpen}
                onClose={handleDialogClose}
                onSuccess={handleSuccess}
                initialData={editingAlbum || undefined}
                mode={editingAlbum ? 'edit' : 'create'}
                albumId={editingAlbum?.id}
            />
        </div>
    );
}
