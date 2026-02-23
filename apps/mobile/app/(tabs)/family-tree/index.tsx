/**
 * Family Tree main screen — `/family-tree/`.
 *
 * Fetches the tree data via React Query, renders the mobile-optimised
 * FamilyTreeView, and supports navigating to member detail.
 */
import { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { FamilyMemberDto } from '@repo/shared/types';

import { FamilyTreeView, MemberSearchSheet, LoadingSpinner } from '@/components/features/family-tree';
import { useFamilyTree, useFamilyMembers } from '@/lib/hooks/useApi';

export default function FamilyTreeScreen() {
    const [searchVisible, setSearchVisible] = useState(false);

    // Fetch tree hierarchy + flat member list (for search)
    const { data: treeData, isLoading: treeLoading, error: treeError } = useFamilyTree();
    const { data: membersData } = useFamilyMembers({ limit: 500 });

    // ── Handlers ──
    const handleMemberPress = useCallback((member: FamilyMemberDto) => {
        router.push(`/(tabs)/family-tree/${member.id}`);
    }, []);

    const handleSearchSelect = useCallback((member: FamilyMemberDto) => {
        setSearchVisible(false);
        router.push(`/(tabs)/family-tree/${member.id}`);
    }, []);

    // ── Loading & error states ──
    if (treeLoading) {
        return <LoadingSpinner message="Đang tải cây gia phả…" />;
    }

    if (treeError) {
        return <LoadingSpinner message="Không thể tải dữ liệu gia phả" />;
    }

    return (
        <View style={styles.container}>
            <FamilyTreeView
                treeData={treeData ?? []}
                onMemberPress={handleMemberPress}
            />

            {/* Search overlay */}
            {searchVisible && (
                <MemberSearchSheet
                    members={membersData?.data ?? []}
                    onSelect={handleSearchSelect}
                    onClose={() => setSearchVisible(false)}
                />
            )}

            {/* FAB: Add new member */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/(tabs)/family-tree/create')}
                activeOpacity={0.85}
            >
                <Ionicons name="person-add" size={24} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafb',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#1e6b3a',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#1e6b3a',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 8,
    },
});
