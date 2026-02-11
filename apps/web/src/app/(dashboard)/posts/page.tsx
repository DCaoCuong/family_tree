/**
 * Posts List Page
 * Display all posts with filtering and search capabilities
 */

'use client';

import type { Metadata } from 'next';
import { generateListPageMetadata } from '@/lib/seo';

// SEO Metadata
export const metadata: Metadata = generateListPageMetadata(
    'Bài viết',
    'Chia sẻ câu chuyện và kỷ niệm gia đình',
    '/posts'
);

import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PostCard } from '@/components/features/posts/post-card';
import { usePosts, useDeletePost } from '@/hooks/use-posts';
import type { PostDto } from '@/lib/api/posts';

// ============================================
// Page Component
// ============================================

export default function PostsPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [showPublished, setShowPublished] = useState<boolean | undefined>(undefined);

    // Fetch posts
    const { posts, isLoading, error, refetch } = usePosts({
        published: showPublished,
    });
    const { deletePost } = useDeletePost();

    // Filter posts by search term
    const filteredPosts = posts.filter((post) => {
        if (!searchTerm) return true;
        const searchLower = searchTerm.toLowerCase();
        return (
            post.title.toLowerCase().includes(searchLower) ||
            post.excerpt?.toLowerCase().includes(searchLower)
        );
    });

    // Handlers
    const handleCreateNew = () => {
        router.push('/posts/new');
    };

    const handleEdit = (post: PostDto) => {
        router.push(`/posts/${post.slug}/edit`);
    };

    const handleDelete = async (postId: string) => {
        try {
            await deletePost(postId);
            refetch();
        } catch (error) {
            console.error('Failed to delete post:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Bài viết</h1>
                        <p className="text-gray-600 mt-1">Chia sẻ câu chuyện và kỷ niệm gia đình</p>
                    </div>
                    <button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Tạo bài viết
                    </button>
                </div>

                {/* Search and Filters */}
                <div className="mb-6 space-y-4">
                    {/* Search */}
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Tìm kiếm bài viết..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Filter Tabs */}
                    <div className="bg-white rounded-lg shadow-sm p-2">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-gray-500" />
                            <button
                                onClick={() => setShowPublished(undefined)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showPublished === undefined
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Tất cả
                            </button>
                            <button
                                onClick={() => setShowPublished(true)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showPublished === true
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Đã xuất bản
                            </button>
                            <button
                                onClick={() => setShowPublished(false)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showPublished === false
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Bản nháp
                            </button>
                        </div>
                    </div>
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
                {!isLoading && filteredPosts.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg">
                        <p className="text-gray-500">
                            {searchTerm
                                ? 'Không tìm thấy bài viết nào'
                                : showPublished === true
                                    ? 'Chưa có bài viết đã xuất bản'
                                    : showPublished === false
                                        ? 'Chưa có bản nháp nào'
                                        : 'Chưa có bài viết nào'}
                        </p>
                        {!searchTerm && (
                            <button
                                onClick={handleCreateNew}
                                className="mt-4 text-blue-600 hover:underline"
                            >
                                Tạo bài viết đầu tiên
                            </button>
                        )}
                    </div>
                )}

                {/* Posts Grid */}
                {!isLoading && filteredPosts.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPosts.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
