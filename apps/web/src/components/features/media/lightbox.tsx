/**
 * Lightbox Component
 * Full-screen image viewer with navigation
 */

'use client';

import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaDto } from '@/lib/api/albums';

// ============================================
// Component Props
// ============================================

interface LightboxProps {
    media: MediaDto[];
    initialIndex: number;
    isOpen: boolean;
    onClose: () => void;
}

export function Lightbox({ media, initialIndex, isOpen, onClose }: LightboxProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    useEffect(() => {
        setCurrentIndex(initialIndex);
    }, [initialIndex]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'ArrowLeft') {
                handlePrevious();
            } else if (e.key === 'ArrowRight') {
                handleNext();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, currentIndex]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!isOpen || media.length === 0) return null;

    const current = media[currentIndex];
    const hasPrevious = currentIndex > 0;
    const hasNext = currentIndex < media.length - 1;

    const handlePrevious = () => {
        if (hasPrevious) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    const handleNext = () => {
        if (hasNext) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-white hover:bg-white/10 rounded-lg transition-colors z-10"
            >
                <X className="w-6 h-6" />
            </button>

            {/* Previous Button */}
            {hasPrevious && (
                <button
                    onClick={handlePrevious}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-white hover:bg-white/10 rounded-lg transition-colors z-10"
                >
                    <ChevronLeft className="w-8 h-8" />
                </button>
            )}

            {/* Next Button */}
            {hasNext && (
                <button
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white hover:bg-white/10 rounded-lg transition-colors z-10"
                >
                    <ChevronRight className="w-8 h-8" />
                </button>
            )}

            {/* Image */}
            <div className="max-w-7xl max-h-[90vh] flex items-center justify-center px-16">
                <img
                    src={current.url}
                    alt={current.caption || 'Media'}
                    className="max-w-full max-h-[90vh] object-contain"
                />
            </div>

            {/* Caption & Counter */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                <div className="max-w-7xl mx-auto">
                    {current.caption && (
                        <p className="text-white text-lg mb-2">{current.caption}</p>
                    )}
                    <p className="text-gray-300 text-sm">
                        {currentIndex + 1} / {media.length}
                    </p>
                </div>
            </div>
        </div>
    );
}
