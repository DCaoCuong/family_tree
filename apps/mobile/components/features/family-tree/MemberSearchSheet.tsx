/**
 * MemberSearchSheet: A bottom-sheet-style search panel to quickly
 * find and navigate to a family member on the tree.
 */
import { useState, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { FamilyMemberDto, Gender } from '@repo/shared/types';

// ─── Gender label + badge colours ───────────────────────────
const genderLabel: Record<Gender, string> = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };
const genderBadge: Record<Gender, { bg: string; fg: string }> = {
    MALE: { bg: '#dbeafe', fg: '#2563eb' },
    FEMALE: { bg: '#fce7f3', fg: '#db2777' },
    OTHER: { bg: '#ede9fe', fg: '#7c3aed' },
};

// ─── Props ──────────────────────────────────────────────────
interface MemberSearchSheetProps {
    members: FamilyMemberDto[];
    onSelect: (member: FamilyMemberDto) => void;
    onClose: () => void;
}

// ─── Component ──────────────────────────────────────────────
export function MemberSearchSheet({ members, onSelect, onClose }: MemberSearchSheetProps) {
    const [query, setQuery] = useState('');

    const filtered = members.filter((m) =>
        m.fullName.toLowerCase().includes(query.toLowerCase()),
    );

    const handleSelect = useCallback(
        (member: FamilyMemberDto) => {
            Keyboard.dismiss();
            onSelect(member);
        },
        [onSelect],
    );

    return (
        <View style={styles.overlay}>
            <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />

            <View style={styles.sheet}>
                {/* Handle */}
                <View style={styles.handleRow}>
                    <View style={styles.handle} />
                </View>

                {/* Search bar */}
                <View style={styles.searchRow}>
                    <Ionicons name="search" size={18} color="#94a3b8" style={{ marginRight: 8 }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm thành viên…"
                        placeholderTextColor="#94a3b8"
                        value={query}
                        onChangeText={setQuery}
                        autoFocus
                        autoCapitalize="none"
                        returnKeyType="search"
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close-circle" size={18} color="#94a3b8" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Results */}
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.id}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ paddingBottom: 40 }}
                    ListEmptyComponent={
                        <View style={styles.emptyRow}>
                            <Text style={styles.emptyText}>
                                {query ? 'Không tìm thấy thành viên' : 'Nhập tên để tìm kiếm'}
                            </Text>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const badge = genderBadge[item.gender] ?? genderBadge.OTHER;
                        return (
                            <TouchableOpacity
                                style={styles.resultRow}
                                onPress={() => handleSelect(item)}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.avatar, { backgroundColor: badge.bg }]}>
                                    <Text style={[styles.avatarText, { color: badge.fg }]}>
                                        {item.fullName.charAt(0)}
                                    </Text>
                                </View>
                                <View style={styles.resultInfo}>
                                    <Text style={styles.resultName}>{item.fullName}</Text>
                                    <Text style={styles.resultMeta}>
                                        Đời {item.generation} • {genderLabel[item.gender] ?? 'Khác'}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color="#cbd5e1" />
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>
        </View>
    );
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    sheet: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '65%',
        paddingTop: 8,
        paddingHorizontal: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    handleRow: {
        alignItems: 'center',
        paddingBottom: 8,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#e2e8f0',
    },

    // Search bar
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#0f172a',
    },

    // Results
    resultRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    avatar: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '700',
    },
    resultInfo: {
        flex: 1,
    },
    resultName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#0f172a',
    },
    resultMeta: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },

    // Empty
    emptyRow: {
        paddingVertical: 32,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 14,
        color: '#94a3b8',
    },
});
