/**
 * TreeControls: Floating overlay buttons for controlling the tree view.
 *
 *  - Zoom In / Zoom Out
 *  - Fit to Screen (reset)
 *  - Search toggle
 */
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
    primary: '#1e6b3a',
    primaryLight: '#22c55e',
    card: 'rgba(255,255,255,0.92)',
    border: '#e2e8f0',
    text: '#0f172a',
};

interface TreeControlsProps {
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFitToScreen: () => void;
    onToggleSearch?: () => void;
    zoomLevel: number;
}

export function TreeControls({
    onZoomIn,
    onZoomOut,
    onFitToScreen,
    onToggleSearch,
    zoomLevel,
}: TreeControlsProps) {
    const zoomPercent = Math.round(zoomLevel * 100);

    return (
        <View style={styles.wrapper}>
            {/* Zoom controls */}
            <View style={styles.controlGroup}>
                <TouchableOpacity
                    style={styles.button}
                    onPress={onZoomIn}
                    activeOpacity={0.7}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                >
                    <Ionicons name="add" size={22} color={COLORS.text} />
                </TouchableOpacity>

                <View style={styles.dividerH} />

                <Text style={styles.zoomText}>{zoomPercent}%</Text>

                <View style={styles.dividerH} />

                <TouchableOpacity
                    style={styles.button}
                    onPress={onZoomOut}
                    activeOpacity={0.7}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                >
                    <Ionicons name="remove" size={22} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Utility row */}
            <View style={[styles.controlGroup, { marginTop: 8 }]}>
                <TouchableOpacity
                    style={styles.button}
                    onPress={onFitToScreen}
                    activeOpacity={0.7}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                >
                    <Ionicons name="scan-outline" size={20} color={COLORS.text} />
                </TouchableOpacity>

                {onToggleSearch && (
                    <>
                        <View style={styles.dividerH} />
                        <TouchableOpacity
                            style={styles.button}
                            onPress={onToggleSearch}
                            activeOpacity={0.7}
                            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                        >
                            <Ionicons name="search" size={20} color={COLORS.text} />
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        bottom: 24,
        right: 16,
        alignItems: 'flex-end',
    },
    controlGroup: {
        flexDirection: 'column',
        backgroundColor: COLORS.card,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    button: {
        width: 44,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dividerH: {
        height: 1,
        backgroundColor: COLORS.border,
    },
    zoomText: {
        textAlign: 'center',
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        paddingVertical: 4,
        minWidth: 44,
    },
});
