import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/stores/auth.store';

export default function Index() {
    const { isAuthenticated, isLoading } = useAuthStore();

    useEffect(() => {
        if (isLoading) return;

        if (isAuthenticated) {
            router.replace('/(tabs)/family-tree');
        } else {
            router.replace('/(auth)/login');
        }
    }, [isAuthenticated, isLoading]);

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#2563eb" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
    },
});
