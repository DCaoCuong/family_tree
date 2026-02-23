/**
 * MemberNode: Individual SVG node for a family member in the tree.
 *
 * Renders a rounded-rect "card" with:
 *  - Gender-coded gradient header
 *  - Avatar circle (initial letter)
 *  - Name label (max 2 lines, auto-truncated)
 *  - Generation badge
 */
import { G, Rect, Circle, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import type { FamilyMemberDto, Gender } from '@repo/shared/types';

// ─── Constants ──────────────────────────────────────────────
export const NODE_WIDTH = 140;
export const NODE_HEIGHT = 100;
const AVATAR_RADIUS = 18;
const BORDER_RADIUS = 14;

// ─── Gender-based palette ───────────────────────────────────
const palette: Record<Gender, { gradStart: string; gradEnd: string; avatarBg: string; badge: string }> = {
    MALE: {
        gradStart: '#2563eb',
        gradEnd: '#1d4ed8',
        avatarBg: '#3b82f6',
        badge: '#dbeafe',
    },
    FEMALE: {
        gradStart: '#db2777',
        gradEnd: '#be185d',
        avatarBg: '#ec4899',
        badge: '#fce7f3',
    },
    OTHER: {
        gradStart: '#7c3aed',
        gradEnd: '#6d28d9',
        avatarBg: '#8b5cf6',
        badge: '#ede9fe',
    },
};

// ─── Helpers ────────────────────────────────────────────────
function getInitial(name: string): string {
    const parts = name.trim().split(/\s+/);
    return parts.length > 0 ? parts[parts.length - 1].charAt(0).toUpperCase() : '?';
}

function truncateName(name: string, maxLen = 16): string {
    return name.length > maxLen ? name.substring(0, maxLen - 1) + '…' : name;
}

// ─── Props ──────────────────────────────────────────────────
interface MemberNodeProps {
    member: FamilyMemberDto;
    x: number;
    y: number;
    isSelected?: boolean;
    onPress?: (member: FamilyMemberDto) => void;
}

// ─── Component ──────────────────────────────────────────────
export function MemberNode({ member, x, y, isSelected, onPress }: MemberNodeProps) {
    const p = palette[member.gender] ?? palette.OTHER;
    const gradId = `grad-${member.id}`;
    const initial = getInitial(member.fullName);

    const handlePress = () => {
        onPress?.(member);
    };

    // Split full name for two-line display
    const nameParts = member.fullName.split(' ');
    let line1 = member.fullName;
    let line2 = '';
    if (nameParts.length > 2) {
        const mid = Math.ceil(nameParts.length / 2);
        line1 = truncateName(nameParts.slice(0, mid).join(' '), 14);
        line2 = truncateName(nameParts.slice(mid).join(' '), 14);
    } else {
        line1 = truncateName(member.fullName, 14);
    }

    return (
        <G x={x - NODE_WIDTH / 2} y={y - NODE_HEIGHT / 2} onPress={handlePress}>
            {/* Defs for gradient */}
            <Defs>
                <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={p.gradStart} stopOpacity="1" />
                    <Stop offset="1" stopColor={p.gradEnd} stopOpacity="1" />
                </LinearGradient>
            </Defs>

            {/* Drop shadow (simulated) */}
            <Rect
                x={2}
                y={3}
                width={NODE_WIDTH}
                height={NODE_HEIGHT}
                rx={BORDER_RADIUS}
                fill="rgba(0,0,0,0.08)"
            />

            {/* Card background */}
            <Rect
                x={0}
                y={0}
                width={NODE_WIDTH}
                height={NODE_HEIGHT}
                rx={BORDER_RADIUS}
                fill="#ffffff"
                stroke={isSelected ? p.gradStart : '#e2e8f0'}
                strokeWidth={isSelected ? 2.5 : 1}
            />

            {/* Gradient header strip */}
            <Rect
                x={0}
                y={0}
                width={NODE_WIDTH}
                height={36}
                rx={BORDER_RADIUS}
                fill={`url(#${gradId})`}
            />
            {/* Cover bottom corners of header */}
            <Rect
                x={0}
                y={22}
                width={NODE_WIDTH}
                height={14}
                fill={`url(#${gradId})`}
            />

            {/* Avatar Circle */}
            <Circle
                cx={NODE_WIDTH / 2}
                cy={36}
                r={AVATAR_RADIUS}
                fill={p.avatarBg}
                stroke="#ffffff"
                strokeWidth={2.5}
            />
            <SvgText
                x={NODE_WIDTH / 2}
                y={42}
                textAnchor="middle"
                fontSize={15}
                fontWeight="700"
                fill="#ffffff"
            >
                {initial}
            </SvgText>

            {/* Name Label(s) */}
            <SvgText
                x={NODE_WIDTH / 2}
                y={line2 ? 66 : 70}
                textAnchor="middle"
                fontSize={11}
                fontWeight="600"
                fill="#1e293b"
            >
                {line1}
            </SvgText>
            {line2 ? (
                <SvgText
                    x={NODE_WIDTH / 2}
                    y={78}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight="600"
                    fill="#1e293b"
                >
                    {line2}
                </SvgText>
            ) : null}

            {/* Generation badge */}
            <Rect
                x={NODE_WIDTH / 2 - 16}
                y={NODE_HEIGHT - 18}
                width={32}
                height={16}
                rx={8}
                fill={p.badge}
            />
            <SvgText
                x={NODE_WIDTH / 2}
                y={NODE_HEIGHT - 7}
                textAnchor="middle"
                fontSize={9}
                fontWeight="700"
                fill={p.gradStart}
            >
                Đ{member.generation}
            </SvgText>
        </G>
    );
}
