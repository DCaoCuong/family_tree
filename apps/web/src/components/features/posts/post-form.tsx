/**
 * Post Form Component
 * Form for creating and editing posts
 */

'use client';

import { useState } from 'react';
import { RichEditor } from './rich-editor';
import type { CreatePostDto, UpdatePostDto, Visibility } from '@/lib/api/posts';

// ============================================
// Component Props
// ============================================

interface PostFormProps {
    initialData?: Partial<CreatePostDto>;
    onSubmit: (data: CreatePostDto | UpdatePostDto) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    mode?: 'create' | 'edit';
}

export function PostForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading,
    mode = 'create',
}: PostFormProps) {
    const [title, setTitle] = useState(initialData?.title || '');
    const [content, setContent] = useState(initialData?.content || '');
    const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
    const [visibility, setVisibility] = useState<Visibility>(
        initialData?.visibility || 'FAMILY'
    );
    const [published, setPublished] = useState(initialData?.published || false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!title.trim()) {
            newErrors.title = 'Tiêu đề không được để trống';
        }

        if (!content.trim()) {
            newErrors.content = 'Nội dung không được để trống';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        const data: CreatePostDto = {
            title: title.trim(),
            content: content.trim(),
            excerpt: excerpt.trim() || undefined,
            visibility,
            published,
        };

        try {
            await onSubmit(data);
        } catch (error) {
            console.error('Failed to submit post:', error);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề <span className="text-red-500">*</span>
                </label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Nhập tiêu đề bài viết"
                    disabled={isLoading}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 disabled:bg-gray-100 disabled:text-gray-500 ${errors.title ? 'border-red-500' : 'border-gray-300'
                        }`}
                />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            {/* Content */}
            <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung <span className="text-red-500">*</span>
                </label>
                <RichEditor
                    value={content}
                    onChange={setContent}
                    placeholder="Nhập nội dung bài viết..."
                    disabled={isLoading}
                />
                {errors.content && <p className="mt-1 text-sm text-red-600">{errors.content}</p>}
            </div>

            {/* Excerpt */}
            <div>
                <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 mb-1">
                    Tóm tắt <span className="text-gray-400">(tùy chọn)</span>
                </label>
                <textarea
                    id="excerpt"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Nhập tóm tắt ngắn gọn về bài viết..."
                    rows={3}
                    disabled={isLoading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 disabled:bg-gray-100 disabled:text-gray-500 resize-none"
                />
            </div>

            {/* Visibility */}
            <div>
                <label htmlFor="visibility" className="block text-sm font-medium text-gray-700 mb-1">
                    Quyền xem
                </label>
                <select
                    id="visibility"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as Visibility)}
                    disabled={isLoading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 disabled:bg-gray-100 disabled:text-gray-500"
                >
                    <option value="PUBLIC">Công khai - Mọi người có thể xem</option>
                    <option value="FAMILY">Gia đình - Chỉ thành viên gia đình</option>
                    <option value="PRIVATE">Riêng tư - Chỉ mình tôi</option>
                </select>
            </div>

            {/* Published Checkbox */}
            <div className="flex items-center">
                <input
                    id="published"
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    disabled={isLoading}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                />
                <label htmlFor="published" className="ml-2 text-sm text-gray-700">
                    Xuất bản ngay
                    {!published && (
                        <span className="ml-1 text-gray-500">(để trống để lưu nháp)</span>
                    )}
                </label>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isLoading}
                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                    Hủy
                </button>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading
                        ? 'Đang lưu...'
                        : mode === 'create'
                            ? published
                                ? 'Xuất bản'
                                : 'Lưu nháp'
                            : 'Cập nhật'}
                </button>
            </div>
        </form>
    );
}
