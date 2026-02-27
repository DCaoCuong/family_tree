/**
 * Global Search Page
 * Search across all entities (members, events, traditions, posts, albums)
 */

'use client';

import { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import { SearchResultCard, type SearchResult, type SearchResultType } from '@/components/features/search/search-result-card';
import { useFamilyMembers } from '@/hooks/use-family-members';
import { useTimeline } from '@/hooks/use-timeline';
import { useTraditions } from '@/hooks/use-traditions';
import { usePosts } from '@/hooks/use-posts';
import { useAlbums } from '@/hooks/use-albums';

// ============================================
// Filter Tabs Configuration
// ============================================

const FILTER_TABS: { value: SearchResultType | 'all'; label: string }[] = [
    { value: 'all', label: 'Tất cả' },
    { value: 'member', label: 'Thành viên' },
    { value: 'event', label: 'Sự kiện' },
    { value: 'tradition', label: 'Truyền thống' },
    { value: 'post', label: 'Bài viết' },
    { value: 'album', label: 'Album' },
];

// ============================================
// Page Component
// ============================================

export default function SearchPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState<SearchResultType | 'all'>('all');

    // Fetch data from all entities
    const familyMembersQuery = useFamilyMembers({});
    const { events, isLoading: loadingEvents } = useTimeline();
    const { traditions, isLoading: loadingTraditions } = useTraditions({});
    const { posts, isLoading: loadingPosts } = usePosts({ published: true });
    const { albums, isLoading: loadingAlbums } = useAlbums();

    const members = familyMembersQuery.data?.data || [];
    const loadingMembers = familyMembersQuery.isLoading;

    const isLoading = loadingMembers || loadingEvents || loadingTraditions || loadingPosts || loadingAlbums;

    // Build search results array
    const allResults = useMemo<SearchResult[]>(() => {
        const results: SearchResult[] = [];

        // Add members
        members.forEach((member: any) => {
            results.push({
                id: member.id,
                type: 'member',
                title: member.fullName,
                description: member.biography,
                metadata: `Thế hệ ${member.generation}${member.birthDate ? ` • Sinh ${member.birthDate}` : ''}`,
                path: `/family-tree/${member.id}`,
            });
        });

        // Add events
        events.forEach((event) => {
            results.push({
                id: event.id,
                type: 'event',
                title: event.title,
                description: event.description,
                metadata: event.eventDate,
                path: `/timeline?eventId=${event.id}`,
            });
        });

        // Add traditions
        traditions.forEach((tradition) => {
            results.push({
                id: tradition.id,
                type: 'tradition',
                title: tradition.title,
                description: tradition.description,
                metadata: tradition.category,
                path: `/traditions?traditionId=${tradition.id}`,
            });
        });

        // Add posts
        posts.forEach((post) => {
            results.push({
                id: post.id,
                type: 'post',
                title: post.title,
                description: post.excerpt,
                metadata: post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('vi-VN') : undefined,
                path: `/posts/${post.slug}`,
            });
        });

        // Add albums
        albums.forEach((album) => {
            results.push({
                id: album.id,
                type: 'album',
                title: album.title,
                description: album.description,
                metadata: `${album.mediaCount || 0} ảnh`,
                path: `/albums/${album.id}`,
            });
        });

        return results;
    }, [members, events, traditions, posts, albums]);

    // Filter results by search query and selected tab
    const filteredResults = useMemo(() => {
        let results = allResults;

        // Filter by entity type
        if (selectedFilter !== 'all') {
            results = results.filter((r) => r.type === selectedFilter);
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            results = results.filter(
                (r) =>
                    r.title.toLowerCase().includes(query) ||
                    r.description?.toLowerCase().includes(query) ||
                    r.metadata?.toLowerCase().includes(query)
            );
        }

        return results;
    }, [allResults, searchQuery, selectedFilter]);

    // Group results by type for display
    const resultsByType = useMemo(() => {
        const grouped: Record<string, number> = {
            all: filteredResults.length,
            member: 0,
            event: 0,
            tradition: 0,
            post: 0,
            album: 0,
        };

        filteredResults.forEach((result) => {
            grouped[result.type] = (grouped[result.type] || 0) + 1;
        });

        return grouped;
    }, [filteredResults]);

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Tìm kiếm</h1>
                    <p className="text-gray-600">Tìm kiếm thành viên, sự kiện, truyền thống, bài viết và album</p>
                </div>

                {/* Search Input */}
                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Nhập từ khóa tìm kiếm..."
                            className="w-full pl-12 pr-4 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="mb-6 bg-white rounded-lg shadow-sm p-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Filter className="w-4 h-4 text-gray-500" />
                        {FILTER_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => setSelectedFilter(tab.value)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === tab.value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {tab.label}
                                {resultsByType[tab.value] > 0 && (
                                    <span className="ml-1.5">({resultsByType[tab.value]})</span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                )}

                {/* Empty State - No Search Query */}
                {!isLoading && !searchQuery.trim() && (
                    <div className="text-center py-12 bg-white rounded-lg">
                        <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">Nhập từ khóa để bắt đầu tìm kiếm</p>
                        <p className="text-gray-400 text-sm mt-2">
                            Tìm kiếm trên tất cả thành viên, sự kiện, truyền thống, bài viết và album
                        </p>
                    </div>
                )}

                {/* Empty State - No Results */}
                {!isLoading && searchQuery.trim() && filteredResults.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg">
                        <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">Không tìm thấy kết quả nào</p>
                        <p className="text-gray-400 text-sm mt-2">
                            Thử sử dụng từ khóa khác hoặc bỏ bộ lọc
                        </p>
                    </div>
                )}

                {/* Results */}
                {!isLoading && filteredResults.length > 0 && (
                    <div>
                        <div className="mb-4 text-sm text-gray-600">
                            Tìm thấy <span className="font-semibold">{filteredResults.length}</span> kết quả
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredResults.map((result) => (
                                <SearchResultCard key={`${result.type}-${result.id}`} result={result} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
