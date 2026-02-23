import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

const COLORS = {
    primary: '#1e6b3a',
    background: '#f0fdf4',
    textSecondary: '#475569',
};

export function LoadingSpinner({ message = 'Đang tải...' }: { message?: string }) {
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.text}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.background,
        gap: 16,
    },
    text: {
        fontSize: 15,
        color: COLORS.textSecondary,
        letterSpacing: 0.2,
    },
});
