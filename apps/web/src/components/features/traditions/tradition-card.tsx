/**
 * Tradition Card Component
 * Card display for individual traditions
 */

'use client';

import { Edit2, Trash2, Calendar } from 'lucide-react';
import type { TraditionDto, TraditionCategory } from '@repo/shared/types';

// ============================================
// Category Colors
// ============================================

const categoryColors: Record<TraditionCategory, { bg: string; text: string; border: string }> = {
    FESTIVAL: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },
    CEREMONY: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
    CUISINE: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
    CRAFT: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-300' },
    RULE: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
    OTHER: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' },
};

const categoryLabels: Record<TraditionCategory, string> = {
    FESTIVAL: 'Lễ hội',
    CEREMONY: 'Nghi lễ',
    CUISINE: 'Ẩm thực',
    CRAFT: 'Thủ công',
    RULE: 'Quy tắc',
    OTHER: 'Khác',
};

// ============================================
// Component Props
// ============================================

interface TraditionCardProps {
    tradition: TraditionDto;
    onEdit?: (tradition: TraditionDto) => void;
    onDelete?: (traditionId: string) => void;
}

export function TraditionCard({ tradition, onEdit, onDelete }: TraditionCardProps) {
    const colors = categoryColors[tradition.category];

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{tradition.title}</h3>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${colors.bg} ${colors.text} border ${colors.border}`}>
                        {categoryLabels[tradition.category]}
                    </span>
                </div>

                {/* Actions */}
                {(onEdit || onDelete) && (
                    <div className="flex gap-2 ml-4">
                        {onEdit && (
                            <button
                                onClick={() => onEdit(tradition)}
                                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="Chỉnh sửa"
                            >
                                <Edit2 className="w-4 h-4" />
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={() => {
                                    if (confirm('Bạn có chắc chắn muốn xóa truyền thống này?')) {
                                        onDelete(tradition.id);
                                    }
                                }}
                                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Xóa"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Recurring Date */}
            {tradition.recurringDate && (
                <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Ngày {tradition.recurringDate} (âm lịch)</span>
                </div>
            )}

            {/* Description */}
            {tradition.description && (
                <p className="text-sm text-gray-700 line-clamp-3">
                    {tradition.description}
                </p>
            )}
        </div>
    );
}
