/**
 * Event Type Icons
 * Helper to get icons and colors for different event types
 */

import { Baby, Bird, Heart, Trophy, Plane, Scroll, Pin } from 'lucide-react';
import type { EventType } from '@repo/shared/types';
import type { LucideIcon } from 'lucide-react';

// ============================================
// Icon Mapping
// ============================================

export const eventTypeIcons: Record<EventType, LucideIcon> = {
    BIRTH: Baby,
    DEATH: Bird,
    MARRIAGE: Heart,
    ACHIEVEMENT: Trophy,
    MIGRATION: Plane,
    HISTORICAL: Scroll,
    OTHER: Pin,
};

// ============================================
// Color Mapping
// ============================================

export const eventTypeColors: Record<EventType, string> = {
    BIRTH: 'text-green-500',
    DEATH: 'text-gray-500',
    MARRIAGE: 'text-pink-500',
    ACHIEVEMENT: 'text-yellow-500',
    MIGRATION: 'text-blue-500',
    HISTORICAL: 'text-purple-500',
    OTHER: 'text-slate-500',
};

export const eventTypeBgColors: Record<EventType, string> = {
    BIRTH: 'bg-green-100',
    DEATH: 'bg-gray-100',
    MARRIAGE: 'bg-pink-100',
    ACHIEVEMENT: 'bg-yellow-100',
    MIGRATION: 'bg-blue-100',
    HISTORICAL: 'bg-purple-100',
    OTHER: 'bg-slate-100',
};

// ============================================
// Label Mapping (Vietnamese)
// ============================================

export const eventTypeLabels: Record<EventType, string> = {
    BIRTH: 'Sinh',
    DEATH: 'Mất',
    MARRIAGE: 'Kết hôn',
    ACHIEVEMENT: 'Thành tựu',
    MIGRATION: 'Di cư',
    HISTORICAL: 'Lịch sử',
    OTHER: 'Khác',
};

// ============================================
// Helper Functions
// ============================================

export function getEventIcon(type: EventType): LucideIcon {
    return eventTypeIcons[type] || Pin;
}

export function getEventColor(type: EventType): string {
    return eventTypeColors[type] || 'text-slate-500';
}

export function getEventBgColor(type: EventType): string {
    return eventTypeBgColors[type] || 'bg-slate-100';
}

export function getEventLabel(type: EventType): string {
    return eventTypeLabels[type] || 'Khác';
}
