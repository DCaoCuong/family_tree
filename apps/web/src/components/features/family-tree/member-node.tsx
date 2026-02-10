/**
 * Member Node Component
 * Custom React Flow node for displaying family members in the tree
 */

'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { User, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FamilyMemberDto } from '@repo/shared/types';

export interface MemberNodeData extends FamilyMemberDto {
    hasChildren?: boolean;
    isExpanded?: boolean;
    onExpand?: (id: string) => void;
    isSelected?: boolean;
}

function MemberNodeComponent({ data, selected }: NodeProps<MemberNodeData>) {
    const {
        id,
        fullName,
        gender,
        birthDate,
        deathDate,
        generation,
        avatar,
        hasChildren,
        isExpanded,
        onExpand,
        isSelected,
    } = data;

    // Format dates for display
    const birthYear = birthDate ? new Date(birthDate).getFullYear() : null;
    const deathYear = deathDate ? new Date(deathDate).getFullYear() : null;
    const lifespan = birthYear
        ? deathYear
            ? `${birthYear} - ${deathYear}`
            : `${birthYear} - `
        : null;

    // Gender-based styling
    const genderColor = gender === 'MALE'
        ? 'from-blue-500/20 to-blue-600/20 border-blue-500/30'
        : gender === 'FEMALE'
            ? 'from-pink-500/20 to-pink-600/20 border-pink-500/30'
            : 'from-gray-500/20 to-gray-600/20 border-gray-500/30';

    return (
        <div
            className={cn(
                'group relative min-w-[180px] rounded-xl border-2 bg-gradient-to-br backdrop-blur-sm transition-all duration-200',
                genderColor,
                (selected || isSelected) && 'ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950',
                'hover:shadow-lg hover:shadow-blue-500/20 hover:scale-105'
            )}
        >
            {/* Top Handle for parent connections */}
            <Handle
                type="target"
                position={Position.Top}
                className="!bg-blue-500 !w-3 !h-3 !border-2 !border-slate-900"
            />

            {/* Card Content */}
            <div className="p-4 space-y-2">
                {/* Avatar */}
                <div className="flex justify-center">
                    {avatar ? (
                        <img
                            src={avatar}
                            alt={fullName}
                            className="w-12 h-12 rounded-full object-cover border-2 border-white/20"
                        />
                    ) : (
                        <div className={cn(
                            'w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br',
                            gender === 'MALE'
                                ? 'from-blue-500 to-blue-600'
                                : gender === 'FEMALE'
                                    ? 'from-pink-500 to-pink-600'
                                    : 'from-gray-500 to-gray-600'
                        )}>
                            <User className="w-6 h-6 text-white" />
                        </div>
                    )}
                </div>

                {/* Name */}
                <div className="text-center">
                    <p className="font-semibold text-white text-sm leading-tight truncate" title={fullName}>
                        {fullName}
                    </p>
                </div>

                {/* Lifespan */}
                {lifespan && (
                    <p className="text-xs text-gray-400 text-center">
                        {lifespan}
                    </p>
                )}

                {/* Generation Badge */}
                <div className="flex justify-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/10 text-gray-300">
                        Đời {generation}
                    </span>
                </div>

                {/* Expand Button */}
                {hasChildren && onExpand && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onExpand(id);
                        }}
                        className="w-full flex items-center justify-center gap-1 mt-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-gray-300 hover:text-white transition-colors"
                    >
                        {isExpanded ? (
                            <>
                                <ChevronDown className="w-3 h-3" />
                                Thu gọn
                            </>
                        ) : (
                            <>
                                <ChevronRight className="w-3 h-3" />
                                Mở rộng
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Bottom Handle for children connections */}
            <Handle
                type="source"
                position={Position.Bottom}
                className="!bg-blue-500 !w-3 !h-3 !border-2 !border-slate-900"
            />
        </div>
    );
}

export const MemberNode = memo(MemberNodeComponent);
