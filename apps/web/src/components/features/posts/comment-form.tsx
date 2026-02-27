/**
 * Comment Form Component
 * Form to add or edit a comment
 */

'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

// ============================================
// Component Props
// ============================================

interface CommentFormProps {
    onSubmit: (content: string) => Promise<void>;
    initialValue?: string;
    placeholder?: string;
    submitLabel?: string;
    onCancel?: () => void;
}

// ============================================
// Component
// ============================================

export function CommentForm({
    onSubmit,
    initialValue = '',
    placeholder = 'Viết bình luận...',
    submitLabel = 'Gửi',
    onCancel,
}: CommentFormProps) {
    const [content, setContent] = useState(initialValue);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const trimmedContent = content.trim();
        if (!trimmedContent) {
            setError('Bình luận không được để trống');
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);
            await onSubmit(trimmedContent);
            setContent('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Không thể gửi bình luận');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        setContent(initialValue);
        setError(null);
        onCancel?.();
    };

    const charCount = content.length;
    const maxChars = 1000;

    return (
        <form onSubmit={handleSubmit} className="space-y-2">
            {/* Textarea */}
            <div className="relative">
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={placeholder}
                    disabled={isSubmitting}
                    maxLength={maxChars}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 disabled:bg-gray-100 disabled:text-gray-500 resize-none"
                />

                {/* Character Counter */}
                <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                    {charCount}/{maxChars}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2">
                {onCancel && (
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isSubmitting}
                        className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        Hủy
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting || !content.trim()}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Send className="w-4 h-4" />
                    {isSubmitting ? 'Đang gửi...' : submitLabel}
                </button>
            </div>
        </form>
    );
}
