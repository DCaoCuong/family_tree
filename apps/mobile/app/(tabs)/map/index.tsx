import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api/client';
import type { FamilyMemberDto } from '@repo/shared/types';

export default function MapScreen() {
    // In a real app we would use the existing hook, this is a simplified version
    // Assume family members are fetched
    const { data: members, isLoading } = useQuery<FamilyMemberDto[]>({
        queryKey: ['family-members-map'],
        queryFn: async () => {
            // Simplified fetch, assuming endpoint exists or grabbing all
            const res = await apiClient<any>('/family-tree');
            // Check if response is paginated or flat
            return Array.isArray(res) ? res : res.data || [];
        }
    });

    const membersWithLocation = members?.filter(
        m => (m.currentLatitude && m.currentLongitude) || (m.birthLatitude && m.birthLongitude)
    ) || [];

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.loadingText}>Đang tải bản đồ...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: 14.0583, // Vietnam center roughly
                    longitude: 108.2772,
                    latitudeDelta: 10,
                    longitudeDelta: 10,
                }}
            >
                {membersWithLocation.map(member => {
                    const lat = member.currentLatitude || member.birthLatitude;
                    const lng = member.currentLongitude || member.birthLongitude;

                    if (!lat || !lng) return null;

                    return (
                        <Marker
                            key={member.id}
                            coordinate={{ latitude: lat, longitude: lng }}
                            title={member.fullName}
                            description={member.currentPlace || member.birthPlace || ''}
                        >
                            <Callout>
                                <View style={styles.callout}>
                                    <Text style={styles.name}>{member.fullName}</Text>
                                    <Text style={styles.detail}>{member.currentPlace || member.birthPlace}</Text>
                                </View>
                            </Callout>
                        </Marker>
                    );
                })}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        color: '#6b7280',
    },
    map: {
        width: '100%',
        height: '100%',
    },
    callout: {
        padding: 5,
        minWidth: 100,
    },
    name: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    detail: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 2,
    }
});
