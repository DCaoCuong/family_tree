/**
 * Family Tree Main Page
 * Interactive tree visualization with search, filters, and member management
 */

'use client';

import { useState } from 'react';
import { Search, Plus, Filter, Loader2 } from 'lucide-react';
import { TreeView } from '@/components/features/family-tree/tree-view';
import { MemberPanel } from '@/components/features/family-tree/member-panel';
import { AddMemberDialog } from '@/components/features/family-tree/add-member-dialog';
import { useFamilyTree, useFamilyMember } from '@/hooks/use-family-members';
import type { FamilyMemberDto } from '@repo/shared/types';

export default function FamilyTreePage() {
    const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [maxGenerations, setMaxGenerations] = useState(5);

    // Fetch tree data
    const { data: treeData, isLoading, error } = useFamilyTree(undefined, maxGenerations);

    // Fetch selected member details
    const { data: selectedMember } = useFamilyMember(
        selectedMemberId || '',
        !!selectedMemberId
    );

    const handleNodeClick = (member: FamilyMemberDto) => {
        setSelectedMemberId(member.id);
    };

    const handleClosePanel = () => {
        setSelectedMemberId(null);
    };

    const handleAddMember = () => {
        setIsAddDialogOpen(true);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    <p className="text-gray-500 text-sm">Đang tải gia phả...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="text-center space-y-3">
                    <p className="text-red-400">❌ Không thể tải dữ liệu gia phả</p>
                    <p className="text-sm text-gray-500">Vui lòng thử lại sau</p>
                </div>
            </div>
        );
    }

    if (!treeData || !treeData.root) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="text-center space-y-4 max-w-md">
                    <div className="text-6xl">🌳</div>
                    <p className="text-gray-400">Chưa có thành viên nào trong gia phả</p>
                    <button
                        onClick={handleAddMember}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Thêm thành viên đầu tiên
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[calc(100vh-120px)]">
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Gia Phả</h1>
                    <p className="text-sm text-gray-400 mt-1">
                        {treeData.totalMembers} thành viên • {treeData.maxGeneration} đời
                    </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    {/* Search */}
                    <div className="flex-1 sm:flex-none relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Tìm thành viên..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>

                    {/* Filters */}
                    <button className="p-2 bg-slate-800 hover:bg-slate-700 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Filter className="w-5 h-5" />
                    </button>

                    {/* Add Member Button */}
                    <button
                        onClick={handleAddMember}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Thêm</span>
                    </button>
                </div>
            </div>

            {/* Tree Visualization */}
            <div className="flex-1 bg-slate-950 rounded-xl border border-white/10 overflow-hidden">
                <TreeView
                    treeData={treeData.root}
                    onNodeClick={handleNodeClick}
                    selectedMemberId={selectedMemberId || undefined}
                />
            </div>

            {/* Member Detail Panel */}
            {selectedMemberId && (
                <MemberPanel
                    member={selectedMember || null}
                    onClose={handleClosePanel}
                />
            )}

            {/* Add Member Dialog */}
            <AddMemberDialog
                isOpen={isAddDialogOpen}
                onClose={() => setIsAddDialogOpen(false)}
                defaultGeneration={1}
            />
        </div>
    );
}
