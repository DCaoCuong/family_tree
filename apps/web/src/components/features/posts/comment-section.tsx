/**
 * Comment Section Component
 * Display comments for a post with edit/delete actions
 */

'use client';

import { useState } from 'react';
import { User, Edit2, Trash2 } from 'lucide-react';
import type { CommentDto } from '@/lib/api/posts';

// ============================================
// Component Props
// ============================================

interface CommentSectionProps {
    comments: CommentDto[];
    currentUserId?: string;
    onEdit?: (comment: CommentDto) => void;
    onDelete?: (commentId: string) => void;
}

// ============================================
// Component
// ============================================

export function CommentSection({
    comments,
    currentUserId,
    onEdit,
    onDelete,
}: CommentSectionProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDelete = async (commentId: string) => {
        if (!confirm('Bạn có chắc chắn muốn xóa bình luận này?')) {
            return;
        }

        try {
            setDeletingId(commentId);
            await onDelete?.(commentId);
        } catch (error) {
            console.error('Failed to delete comment:', error);
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Vừa xong';
        if (diffMins < 60) return `${diffMins} phút trước`;
        if (diffHours < 24) return `${diffHours} giờ trước`;
        if (diffDays < 7) return `${diffDays} ngày trước`;

        return new Intl.DateTimeFormat('vi-VN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }).format(date);
    };

    if (comments.length === 0) {
        return (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Chưa có bình luận nào</p>
                <p className="text-sm text-gray-400 mt-1">Hãy là người đầu tiên bình luận!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {comments.map((comment) => {
                const isOwner = currentUserId === comment.author.id;

                return (
                    <div
                        key={comment.id}
                        className="bg-white border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
                    >
                        {/* Header */}
                        <div className="flex items-start gap-3">
                            {/* Avatar */}
                            {comment.author.avatar ? (
                                <img
                                    src={comment.author.avatar}
                                    alt={comment.author.name}
                                    className="w-10 h-10 rounded-full"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                    <User className="w-6 h-6 text-blue-600" />
                                </div>
                            )}

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <div>
                                        <span className="font-medium text-gray-900">
                                            {comment.author.name}
                                        </span>
                                        <span className="text-sm text-gray-500 ml-2">
                                            {formatDate(comment.createdAt)}
                                        </span>
                                        {comment.updatedAt !== comment.createdAt && (
                                            <span className="text-xs text-gray-400 ml-1">
                                                (đã chỉnh sửa)
                                            </span>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    {isOwner && (onEdit || onDelete) && (
                                        <div className="flex gap-1">
                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(comment)}
                                                    className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                    title="Chỉnh sửa"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                            )}
                                            {onDelete && (
                                                <button
                                                    onClick={() => handleDelete(comment.id)}
                                                    disabled={deletingId === comment.id}
                                                    className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Comment text */}
                                <p className="text-gray-700 whitespace-pre-wrap break-words">
                                    {comment.content}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
