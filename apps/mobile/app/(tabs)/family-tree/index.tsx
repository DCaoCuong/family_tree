import { View, Text, StyleSheet } from 'react-native';

export default function FamilyTreeScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>🌳 Gia Phả</Text>
            <Text style={styles.subtitle}>Xem cây gia phả tại đây</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#ffffff',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#1f2937',
    },
    subtitle: {
        fontSize: 16,
        color: '#6b7280',
    },
});
