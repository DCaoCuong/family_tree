import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { SyncIndicator } from '@/components/common/SyncIndicator';

export default function TabsLayout() {
    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
            <SyncIndicator />
            <View style={styles.container}>
                <Tabs
                    screenOptions={{
                        headerShown: false,
                        tabBarActiveTintColor: '#2563eb',
                        tabBarInactiveTintColor: '#9ca3af',
                        tabBarStyle: {
                            borderTopColor: '#e5e7eb',
                            backgroundColor: '#ffffff',
                        },
                    }}
                >
                    <Tabs.Screen
                        name="family-tree"
                        options={{
                            title: 'Gia Phả',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="git-network" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="timeline"
                        options={{
                            title: 'Timeline',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="time" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="map"
                        options={{
                            title: 'Bản Đồ',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="map" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="albums"
                        options={{
                            title: 'Album',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="images" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="profile"
                        options={{
                            title: 'Cá Nhân',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="person" size={size} color={color} />
                            ),
                        }}
                    />
                </Tabs>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    container: {
        flex: 1,
    },
});
