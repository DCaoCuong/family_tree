/**
 * Rich Editor Component
 * Simple rich text editor for post content
 * Future enhancement: integrate @tiptap/react or similar
 */

'use client';

import { useState } from 'react';
import { Bold, Italic, List, ListOrdered, Link as LinkIcon } from 'lucide-react';

// ============================================
// Component Props
// ============================================

interface RichEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

// ============================================
// Component
// ============================================

export function RichEditor({ value, onChange, placeholder, disabled }: RichEditorProps) {
    const [showPreview, setShowPreview] = useState(false);

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden">
            {/* Toolbar */}
            <div className="bg-gray-50 border-b border-gray-300 p-2 flex items-center gap-2">
                {/* Format Buttons - Placeholder for future implementation */}
                <button
                    type="button"
                    className="p-2 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                    title="Bold (Coming soon)"
                    disabled
                >
                    <Bold className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    className="p-2 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                    title="Italic (Coming soon)"
                    disabled
                >
                    <Italic className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1" />
                <button
                    type="button"
                    className="p-2 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                    title="Bullet List (Coming soon)"
                    disabled
                >
                    <List className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    className="p-2 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                    title="Numbered List (Coming soon)"
                    disabled
                >
                    <ListOrdered className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1" />
                <button
                    type="button"
                    className="p-2 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                    title="Insert Link (Coming soon)"
                    disabled
                >
                    <LinkIcon className="w-4 h-4" />
                </button>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Preview Toggle */}
                <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className={`px-3 py-1 text-sm rounded transition-colors ${showPreview
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                >
                    {showPreview ? 'Chỉnh sửa' : 'Xem trước'}
                </button>
            </div>

            {/* Editor/Preview Area */}
            <div className="bg-white">
                {showPreview ? (
                    /* Preview Mode */
                    <div className="p-4 min-h-[300px] prose prose-sm max-w-none">
                        {value ? (
                            <div
                                className="whitespace-pre-wrap"
                                dangerouslySetInnerHTML={{
                                    __html: value.replace(/\n/g, '<br />'),
                                }}
                            />
                        ) : (
                            <p className="text-gray-400 italic">Không có nội dung để xem trước</p>
                        )}
                    </div>
                ) : (
                    /* Editor Mode */
                    <textarea
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder || 'Nhập nội dung bài viết...'}
                        disabled={disabled}
                        className="w-full p-4 min-h-[300px] focus:outline-none resize-none text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"
                    />
                )}
            </div>

            {/* Character Count */}
            <div className="bg-gray-50 border-t border-gray-300 px-4 py-2 text-xs text-gray-500 text-right">
                {value.length} ký tự
            </div>
        </div>
    );
}
