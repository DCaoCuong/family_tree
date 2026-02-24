/**
 * Create Post Page
 * Page for creating a new post
 */

'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PostForm } from '@/components/features/posts/post-form';
import { useCreatePost } from '@/hooks/use-posts';
import type { CreatePostDto, UpdatePostDto } from '@/lib/api/posts';
import type { JSX } from 'react';

// ============================================
// Page Component
// ============================================

export default function NewPostPage(): JSX.Element {
    const router = useRouter();
    const { create, isLoading } = useCreatePost();

    const handleSubmit = async (data: CreatePostDto | UpdatePostDto) => {
        try {
            const post = await create(data as CreatePostDto);
            // Redirect to the post detail page after creation
            router.push(`/posts/${post.slug}`);
        } catch (error) {
            console.error('Failed to create post:', error);
            throw error;
        }
    };

    const handleCancel = () => {
        router.back();
    };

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
                    <h1 className="text-3xl font-bold text-gray-900">Tạo bài viết mới</h1>
                    <p className="text-gray-600 mt-1">
                        Chia sẻ câu chuyện và kỷ niệm với gia đình
                    </p>
                </div>

                {/* Form */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <PostForm
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                        isLoading={isLoading}
                        mode="create"
                    />
                </div>
            </div>
        </div>
    );
}
