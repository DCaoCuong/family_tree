/**
 * Traditions Page
 * Main page for displaying and managing family traditions
 */

import type { Metadata } from 'next';
import { generateListPageMetadata } from '@/lib/seo';

export const metadata: Metadata = generateListPageMetadata(
    'Truyền thống',
    'Quản lý và bảo tồn truyền thống gia đình',
    '/traditions'
);

'use client';

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { TraditionCard } from '@/components/features/traditions/tradition-card';
import { TraditionDialog } from '@/components/features/traditions/tradition-dialog';
import { useTraditions, useDeleteTradition } from '@/hooks/use-traditions';
import type { TraditionCategory, TraditionDto } from '@repo/shared/types';

// ============================================
// Category Configuration
// ============================================

const categories: { value: TraditionCategory | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'FESTIVAL', label: 'Lễ hội' },
    { value: 'CEREMONY', label: 'Nghi lễ' },
    { value: 'CUISINE', label: 'Ẩm thực' },
    { value: 'CRAFT', label: 'Thủ công' },
    { value: 'RULE', label: 'Quy tắc' },
    { value: 'OTHER', label: 'Khác' },
];

export default function TraditionsPage() {
    // State
    const [selectedCategory, setSelectedCategory] = useState<TraditionCategory | 'ALL'>('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingTradition, setEditingTradition] = useState<TraditionDto | null>(null);

    // Hooks
    const { traditions, isLoading, error, refetch } = useTraditions({
        category: selectedCategory === 'ALL' ? undefined : selectedCategory,
        search: searchTerm || undefined,
    });
    const { deleteTradition } = useDeleteTradition();

    // Handlers
    const handleCategoryChange = (category: TraditionCategory | 'ALL') => {
        setSelectedCategory(category);
    };

    const handleSearch = (value: string) => {
        setSearchTerm(value);
    };

    const handleCreateNew = () => {
        setEditingTradition(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (tradition: TraditionDto) => {
        setEditingTradition(tradition);
        setIsDialogOpen(true);
    };

    const handleDelete = async (traditionId: string) => {
        try {
            await deleteTradition(traditionId);
            refetch();
        } catch (error) {
            console.error('Failed to delete tradition:', error);
        }
    };

    const handleDialogClose = () => {
        setIsDialogOpen(false);
        setEditingTradition(null);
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
                        <h1 className="text-3xl font-bold text-gray-900">Truyền thống gia đình</h1>
                        <p className="text-gray-600 mt-1">Lưu giữ và chia sẻ các truyền thống văn hóa</p>
                    </div>
                    <button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Tạo truyền thống
                    </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                            placeholder="Tìm kiếm truyền thống..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                {/* Category Tabs */}
                <div className="mb-6 bg-white rounded-lg shadow-sm p-2">
                    <div className="flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <button
                                key={category.value}
                                onClick={() => handleCategoryChange(category.value)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === category.value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {category.label}
                            </button>
                        ))}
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
                {!isLoading && traditions.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg">
                        <p className="text-gray-500">
                            {searchTerm
                                ? 'Không tìm thấy truyền thống nào'
                                : selectedCategory === 'ALL'
                                    ? 'Chưa có truyền thống nào'
                                    : `Chưa có truyền thống trong danh mục này`}
                        </p>
                    </div>
                )}

                {/* Traditions Grid */}
                {!isLoading && traditions.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {traditions.map((tradition) => (
                            <TraditionCard
                                key={tradition.id}
                                tradition={tradition}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Tradition Dialog */}
            <TraditionDialog
                isOpen={isDialogOpen}
                onClose={handleDialogClose}
                onSuccess={handleSuccess}
                initialData={editingTradition || undefined}
                mode={editingTradition ? 'edit' : 'create'}
                traditionId={editingTradition?.id}
            />
        </div>
    );
}
