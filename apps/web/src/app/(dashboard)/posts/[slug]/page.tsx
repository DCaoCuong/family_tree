/**
 * Post Detail Page
 * Display full post content with comments
 */

import type { Metadata } from 'next';
import { generateDetailPageMetadata, truncateForMeta } from '@/lib/seo';
import { postsApi } from '@/lib/api/posts';

// Generate dynamic metadata
export async function generateMetadata({
    params,
}: {
    params: { slug: string };
}): Promise<Metadata> {
    try {
        const post = await postsApi.getBySlug(params.slug);
        return generateDetailPageMetadata({
            title: post.title,
            description: truncateForMeta(post.excerpt || post.content),
            path: `/posts/${params.slug}`,
        });
    } catch (error) {
        return {
            title: 'Bài viết | Gia Phả',
            description: 'Chi tiết bài viết gia đình',
        };
    }
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, User, Edit, Globe, Eye, Lock } from 'lucide-react';
import { usePostBySlug, useCreateComment, useDeleteComment } from '@/hooks/use-posts';
import { CommentSection } from '@/components/features/posts/comment-section';
import { CommentForm } from '@/components/features/posts/comment-form';
import type { Visibility } from '@/lib/api/posts';

// ============================================
// Component Props
// ============================================

interface PostDetailPageProps {
    params: {
        slug: string;
    };
}

// ============================================
// Visibility Helper
// ============================================

const getVisibilityIcon = (visibility: Visibility) => {
    switch (visibility) {
        case 'PUBLIC':
            return <Globe className="w-4 h-4" />;
        case 'FAMILY':
            return <Eye className="w-4 h-4" />;
        case 'PRIVATE':
            return <Lock className="w-4 h-4" />;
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
    }
};

// ============================================
// Page Component
// ============================================

export default function PostDetailPage({ params }: PostDetailPageProps) {
    const router = useRouter();
    const { slug } = params;

    // Fetch post
    const { post, isLoading, error, refetch } = usePostBySlug(slug);
    const { createComment } = useCreateComment();
    const { deleteComment } = useDeleteComment();

    // TODO: Get current user ID from auth context
    const currentUserId = post?.author.id; // Placeholder

    const handleAddComment = async (content: string) => {
        if (!post) return;

        try {
            await createComment({
                postId: post.id,
                data: { content },
            });
            refetch();
        } catch (error) {
            console.error('Failed to add comment:', error);
            throw error;
        }
    };

    const handleDeleteComment = async (commentId: string) => {
        if (!post) return;

        try {
            await deleteComment({
                postId: post.id,
                commentId,
            });
            refetch();
        } catch (error) {
            console.error('Failed to delete comment:', error);
            throw error;
        }
    };

    const handleEdit = () => {
        router.push(`/posts/${slug}/edit`);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    // Loading State
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // Error State
    if (error || !post) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">
                        {error?.message || 'Không tìm thấy bài viết'}
                    </p>
                    <button
                        onClick={() => router.push('/posts')}
                        className="text-blue-600 hover:underline"
                    >
                        Quay lại danh sách bài viết
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Header Navigation */}
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Quay lại
                </button>

                {/* Post Content Card */}
                <article className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
                    {/* Article Header */}
                    <div className="p-8 border-b border-gray-200">
                        {/* Badges */}
                        <div className="flex items-center gap-2 mb-4">
                            {!post.published && (
                                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                                    Bản nháp
                                </span>
                            )}
                            <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded flex items-center gap-1">
                                {getVisibilityIcon(post.visibility)}
                                {getVisibilityLabel(post.visibility)}
                            </span>
                        </div>

                        {/* Title */}
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>

                        {/* Meta Information */}
                        <div className="flex items-center gap-6 text-gray-600">
                            {/* Author */}
                            <div className="flex items-center gap-2">
                                {post.author.avatar ? (
                                    <img
                                        src={post.author.avatar}
                                        alt={post.author.name}
                                        className="w-10 h-10 rounded-full"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                        <User className="w-6 h-6 text-blue-600" />
                                    </div>
                                )}
                                <div>
                                    <p className="font-medium text-gray-900">{post.author.name}</p>
                                    {post.publishedAt && (
                                        <p className="text-sm text-gray-500 flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(post.publishedAt)}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Edit Button */}
                            {currentUserId === post.author.id && (
                                <button
                                    onClick={handleEdit}
                                    className="ml-auto flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                                >
                                    <Edit className="w-4 h-4" />
                                    Chỉnh sửa
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Article Content */}
                    <div className="p-8 prose prose-lg max-w-none">
                        <div
                            className="whitespace-pre-wrap text-gray-700 leading-relaxed"
                            dangerouslySetInnerHTML={{
                                __html: post.content.replace(/\n/g, '<br />'),
                            }}
                        />
                    </div>
                </article>

                {/* Comments Section */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Bình luận ({post.comments?.length || 0})
                    </h2>

                    {/* Comment Form */}
                    <div className="mb-8">
                        <CommentForm onSubmit={handleAddComment} />
                    </div>

                    {/* Comments List */}
                    <CommentSection
                        comments={post.comments || []}
                        currentUserId={currentUserId}
                        onDelete={handleDeleteComment}
                    />
                </div>
            </div>
        </div>
    );
}
