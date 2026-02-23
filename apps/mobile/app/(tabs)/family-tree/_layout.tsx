import { Stack } from 'expo-router';

export default function FamilyTreeLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen name="index" />
            <Stack.Screen
                name="[memberId]"
                options={{
                    presentation: 'modal',
                    animation: 'slide_from_bottom',
                }}
            />
            <Stack.Screen
                name="create"
                options={{
                    presentation: 'modal',
                    animation: 'slide_from_bottom',
                }}
            />
            <Stack.Screen
                name="edit/[memberId]"
                options={{
                    animation: 'slide_from_right',
                }}
            />
        </Stack>
    );
}
