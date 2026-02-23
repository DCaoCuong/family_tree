/**
 * Full-screen media viewer with swipe navigation.
 *
 * Displays images in a dark overlay modal with
 * swipe-to-dismiss, caption display, and share action.
 */
import { useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    Dimensions,
    Modal,
    FlatList,
    StatusBar,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MediaDto } from '@repo/shared/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Props ──────────────────────────────────────────────────
interface Props {
    visible: boolean;
    media: MediaDto[];
    initialIndex: number;
    onClose: () => void;
}

// ─── Component ──────────────────────────────────────────────
export function MediaViewer({ visible, media, initialIndex, onClose }: Props) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const flatListRef = useRef<FlatList>(null);

    const handleScroll = useCallback((event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / SCREEN_WIDTH);
        if (index >= 0 && index < media.length) {
            setCurrentIndex(index);
        }
    }, [media.length]);

    const currentMedia = media[currentIndex];

    const renderItem = useCallback(({ item }: { item: MediaDto }) => (
        <View style={styles.slide}>
            <Image
                source={{ uri: item.url }}
                style={styles.fullImage}
                resizeMode="contain"
            />
        </View>
    ), []);

    if (!visible || media.length === 0) return null;

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <StatusBar barStyle="light-content" backgroundColor="#000" />
            <View style={styles.container}>
                {/* ── Top bar ── */}
                <View style={styles.topBar}>
                    <TouchableOpacity
                        onPress={onClose}
                        style={styles.closeBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Ionicons name="close" size={26} color="#fff" />
                    </TouchableOpacity>

                    <Text style={styles.counter}>
                        {currentIndex + 1} / {media.length}
                    </Text>

                    <View style={{ width: 40 }} />
                </View>

                {/* ── Image swiper ── */}
                <FlatList
                    ref={flatListRef}
                    data={media}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={handleScroll}
                    initialScrollIndex={initialIndex}
                    getItemLayout={(_, index) => ({
                        length: SCREEN_WIDTH,
                        offset: SCREEN_WIDTH * index,
                        index,
                    })}
                    style={styles.swiper}
                />

                {/* ── Bottom bar ── */}
                <View style={styles.bottomBar}>
                    {currentMedia?.caption ? (
                        <Text style={styles.caption}>{currentMedia.caption}</Text>
                    ) : null}

                    <View style={styles.metaRow}>
                        <Text style={styles.metaText}>{currentMedia?.filename}</Text>
                        {currentMedia?.width && currentMedia?.height ? (
                            <Text style={styles.metaText}>
                                {currentMedia.width} × {currentMedia.height}
                            </Text>
                        ) : null}
                        {currentMedia?.size ? (
                            <Text style={styles.metaText}>
                                {formatFileSize(currentMedia.size)}
                            </Text>
                        ) : null}
                    </View>

                    {/* ── Thumbnail strip ── */}
                    {media.length > 1 && (
                        <FlatList
                            data={media}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.thumbStrip}
                            keyExtractor={(item) => `thumb-${item.id}`}
                            renderItem={({ item, index }) => (
                                <TouchableOpacity
                                    onPress={() => {
                                        setCurrentIndex(index);
                                        flatListRef.current?.scrollToIndex({
                                            index,
                                            animated: true,
                                        });
                                    }}
                                    style={[
                                        styles.thumbItem,
                                        index === currentIndex && styles.thumbItemActive,
                                    ]}
                                >
                                    <Image
                                        source={{ uri: item.url }}
                                        style={styles.thumbImg}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

// ─── Helpers ────────────────────────────────────────────────
function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },

    // Top bar
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 54 : 12,
        paddingBottom: 8,
        paddingHorizontal: 16,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    closeBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    counter: {
        fontSize: 15,
        color: '#fff',
        fontWeight: '600',
    },

    // Swiper
    swiper: {
        flex: 1,
    },
    slide: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullImage: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT * 0.7,
    },

    // Bottom bar
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: Platform.OS === 'ios' ? 34 : 16,
        paddingTop: 12,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    caption: {
        fontSize: 14,
        color: '#fff',
        marginBottom: 8,
        lineHeight: 20,
    },
    metaRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 10,
    },
    metaText: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.6)',
    },

    // Thumbnail strip
    thumbStrip: {
        gap: 6,
        paddingVertical: 6,
    },
    thumbItem: {
        width: 44,
        height: 44,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    thumbItemActive: {
        borderColor: '#6366f1',
    },
    thumbImg: {
        width: '100%',
        height: '100%',
    },
});
