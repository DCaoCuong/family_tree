import { Stack } from 'expo-router';

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                contentStyle: {
                    backgroundColor: '#f0fdf4',
                },
            }}
        >
            <Stack.Screen name="login" />
            <Stack.Screen
                name="register"
                options={{
                    animation: 'slide_from_right',
                }}
            />
            <Stack.Screen
                name="tenant-select"
                options={{
                    animation: 'slide_from_bottom',
                    gestureEnabled: false,
                }}
            />
        </Stack>
    );
}
