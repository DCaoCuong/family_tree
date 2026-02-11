/**
 * Post Card Component
 * Card component for displaying post in list view
 */

'use client';

import { useState } from 'react';
import { Calendar, User, Eye, Lock, Globe, Edit, Trash2, FileText } from 'lucide-react';
import type { PostDto, Visibility } from '@/lib/api/posts';
import { useRouter } from 'next/navigation';

// ============================================
// Component Props
// ============================================

interface PostCardProps {
    post: PostDto;
    onEdit?: (post: PostDto) => void;
    onDelete?: (postId: string) => void;
}

// ============================================
// Visibility Icon Mapper
// ============================================

const getVisibilityIcon = (visibility: Visibility) => {
    switch (visibility) {
        case 'PUBLIC':
            return <Globe className="w-4 h-4" />;
        case 'FAMILY':
            return <Eye className="w-4 h-4" />;
        case 'PRIVATE':
            return <Lock className="w-4 h-4" />;
        default:
            return <Globe className="w-4 h-4" />;
    }
};

const getVisibilityLabel = (visibility: Visibility) => {
    switch (visibility) {
        case 'PUBLIC':
            return 'Công khai';
        case 'FAMILY':
            return 'Gia đình';
        case 'PRIVATE':
            return 'Riêng tư';
        default:
            return 'Công khai';
    }
};

// ============================================
// Component
// ============================================

export function PostCard({ post, onEdit, onDelete }: PostCardProps) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleClick = () => {
        router.push(`/posts/${post.slug}`);
    };

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        onEdit?.(post);
    };

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
            return;
        }

        try {
            setIsDeleting(true);
            await onDelete?.(post.id);
        } catch (error) {
            console.error('Failed to delete post:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }).format(date);
    };

    return (
        <div
            onClick={handleClick}
            className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden border border-gray-200"
        >
            {/* Card Header */}
            <div className="p-6">
                {/* Status Badges */}
                <div className="flex items-center gap-2 mb-3">
                    {!post.published && (
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                            <FileText className="w-3 h-3 inline mr-1" />
                            Bản nháp
                        </span>
                    )}
                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded flex items-center gap-1">
                        {getVisibilityIcon(post.visibility)}
                        {getVisibilityLabel(post.visibility)}
                    </span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                    {post.title}
                </h3>

                {/* Excerpt */}
                {post.excerpt && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {post.excerpt}
                    </p>
                )}

                {/* Meta Information */}
                <div className="flex items-center gap-4 text-sm text-gray-500">
                    {/* Author */}
                    <div className="flex items-center gap-2">
                        {post.author.avatar ? (
                            <img
                                src={post.author.avatar}
                                alt={post.author.name}
                                className="w-6 h-6 rounded-full"
                            />
                        ) : (
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                            </div>
                        )}
                        <span>{post.author.name}</span>
                    </div>

                    {/* Published Date */}
                    {post.published && post.publishedAt && (
                        <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(post.publishedAt)}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Card Footer - Actions */}
            {(onEdit || onDelete) && (
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-2">
                    {onEdit && (
                        <button
                            onClick={handleEdit}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                            <Edit className="w-4 h-4" />
                            Chỉnh sửa
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                        >
                            <Trash2 className="w-4 h-4" />
                            {isDeleting ? 'Đang xóa...' : 'Xóa'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
