/**
 * Edit Post Page
 * Page for editing an existing post
 */

'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { PostForm } from '@/components/features/posts/post-form';
import { usePostBySlug, useUpdatePost, useDeletePost } from '@/hooks/use-posts';
import type { UpdatePostDto } from '@/lib/api/posts';

// ============================================
// Component Props
// ============================================

interface EditPostPageProps {
    params: {
        slug: string;
    };
}

// ============================================
// Page Component
// ============================================

export default function EditPostPage({ params }: EditPostPageProps) {
    const router = useRouter();
    const { slug } = params;

    const { post, isLoading: isLoadingPost, error } = usePostBySlug(slug);
    const { update, isLoading: isUpdating } = useUpdatePost();
    const { deletePost, isLoading: isDeleting } = useDeletePost();

    const handleSubmit = async (data: UpdatePostDto) => {
        if (!post) return;

        try {
            await update({ id: post.id, data });
            // Redirect to post detail after update
            router.push(`/posts/${slug}`);
        } catch (error) {
            console.error('Failed to update post:', error);
            throw error;
        }
    };

    const handleCancel = () => {
        router.push(`/posts/${slug}`);
    };

    const handleDelete = async () => {
        if (!post) return;

        if (!confirm('Bạn có chắc chắn muốn xóa bài viết này? Hành động này không thể hoàn tác.')) {
            return;
        }

        try {
            await deletePost(post.id);
            router.push('/posts');
        } catch (error) {
            console.error('Failed to delete post:', error);
        }
    };

    // Loading State
    if (isLoadingPost) {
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
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Quay lại
                    </button>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Chỉnh sửa bài viết</h1>
                            <p className="text-gray-600 mt-1">Cập nhật nội dung bài viết của bạn</p>
                        </div>

                        {/* Delete Button */}
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                            <Trash2 className="w-4 h-4" />
                            {isDeleting ? 'Đang xóa...' : 'Xóa bài viết'}
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <PostForm
                        initialData={{
                            title: post.title,
                            content: post.content,
                            excerpt: post.excerpt,
                            visibility: post.visibility,
                            published: post.published,
                        }}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                        isLoading={isUpdating}
                        mode="edit"
                    />
                </div>
            </div>
        </div>
    );
}
