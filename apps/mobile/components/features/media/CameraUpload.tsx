/**
 * Camera / Gallery upload component.
 *
 * Provides take-photo (camera) and pick-from-gallery flows
 * using expo-image-picker, with a preview and upload action.
 */
import { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
    Alert,
    ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useUploadMedia } from '@/lib/hooks/useApi';

// ─── Palette ────────────────────────────────────────────────
const COLORS = {
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    primaryBg: '#eef2ff',
    card: '#ffffff',
    bg: '#f8fafc',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    success: '#059669',
    successBg: '#d1fae5',
    camera: '#2563eb',
    cameraBg: '#dbeafe',
    gallery: '#7c3aed',
    galleryBg: '#ede9fe',
};

// ─── Props ──────────────────────────────────────────────────
interface Props {
    albumId: string;
    onSuccess?: () => void;
}

// ─── Component ──────────────────────────────────────────────
export function CameraUpload({ albumId, onSuccess }: Props) {
    const [selectedImages, setSelectedImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const uploadMutation = useUploadMedia();

    // ── Take a photo ──
    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                'Quyền truy cập',
                'Ứng dụng cần quyền sử dụng camera để chụp ảnh',
                [{ text: 'OK' }],
            );
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets.length > 0) {
            setSelectedImages((prev) => [...prev, ...result.assets]);
        }
    };

    // ── Pick from gallery ──
    const pickImages = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                'Quyền truy cập',
                'Ứng dụng cần quyền truy cập thư viện ảnh',
                [{ text: 'OK' }],
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            selectionLimit: 10,
            quality: 0.8,
        });

        if (!result.canceled && result.assets.length > 0) {
            setSelectedImages((prev) => [...prev, ...result.assets]);
        }
    };

    // ── Remove image from selection ──
    const removeImage = (index: number) => {
        setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    };

    // ── Upload all selected images ──
    const uploadAll = async () => {
        if (selectedImages.length === 0) return;

        setUploading(true);
        setUploadProgress(0);

        let successCount = 0;
        const total = selectedImages.length;

        for (let i = 0; i < total; i++) {
            const asset = selectedImages[i];
            try {
                const formData = new FormData();
                formData.append('file', {
                    uri: asset.uri,
                    type: asset.mimeType ?? 'image/jpeg',
                    name: asset.fileName ?? `photo_${Date.now()}.jpg`,
                } as any);

                if (albumId) {
                    formData.append('albumId', albumId);
                }

                await uploadMutation.mutateAsync(formData);
                successCount++;
            } catch (err) {
                console.warn(`Upload failed for image ${i + 1}:`, err);
            }

            setUploadProgress((i + 1) / total);
        }

        setUploading(false);

        if (successCount === total) {
            Alert.alert('Thành công', `Đã tải lên ${successCount} ảnh`);
            setSelectedImages([]);
            onSuccess?.();
        } else if (successCount > 0) {
            Alert.alert(
                'Hoàn thành',
                `Đã tải lên ${successCount}/${total} ảnh. ${total - successCount} ảnh thất bại.`,
            );
            setSelectedImages([]);
            onSuccess?.();
        } else {
            Alert.alert('Lỗi', 'Không thể tải lên ảnh. Vui lòng thử lại.');
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            {/* ── Action buttons ── */}
            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={styles.actionCard}
                    onPress={takePhoto}
                    activeOpacity={0.75}
                    disabled={uploading}
                >
                    <View style={[styles.actionIconCircle, { backgroundColor: COLORS.cameraBg }]}>
                        <Ionicons name="camera" size={28} color={COLORS.camera} />
                    </View>
                    <Text style={styles.actionLabel}>Chụp ảnh</Text>
                    <Text style={styles.actionDesc}>Mở camera để chụp</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionCard}
                    onPress={pickImages}
                    activeOpacity={0.75}
                    disabled={uploading}
                >
                    <View style={[styles.actionIconCircle, { backgroundColor: COLORS.galleryBg }]}>
                        <Ionicons name="images" size={28} color={COLORS.gallery} />
                    </View>
                    <Text style={styles.actionLabel}>Chọn ảnh</Text>
                    <Text style={styles.actionDesc}>Từ thư viện (≤10)</Text>
                </TouchableOpacity>
            </View>

            {/* ── Selected images preview ── */}
            {selectedImages.length > 0 && (
                <View style={styles.previewSection}>
                    <View style={styles.previewHeader}>
                        <Text style={styles.previewTitle}>
                            Ảnh đã chọn ({selectedImages.length})
                        </Text>
                        <TouchableOpacity
                            onPress={() => setSelectedImages([])}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Text style={styles.clearText}>Xoá tất cả</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.imageScroll}
                    >
                        {selectedImages.map((asset, index) => (
                            <View key={`${asset.uri}-${index}`} style={styles.previewItem}>
                                <Image
                                    source={{ uri: asset.uri }}
                                    style={styles.previewImage}
                                    resizeMode="cover"
                                />
                                <TouchableOpacity
                                    style={styles.removeBtn}
                                    onPress={() => removeImage(index)}
                                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                                >
                                    <Ionicons name="close-circle" size={22} color="#dc2626" />
                                </TouchableOpacity>
                                <View style={styles.previewIndex}>
                                    <Text style={styles.previewIndexText}>{index + 1}</Text>
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* ── Upload button ── */}
            {selectedImages.length > 0 && (
                <View style={styles.uploadSection}>
                    {uploading && (
                        <View style={styles.progressContainer}>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${uploadProgress * 100}%` },
                                    ]}
                                />
                            </View>
                            <Text style={styles.progressText}>
                                Đang tải lên... {Math.round(uploadProgress * 100)}%
                            </Text>
                        </View>
                    )}

                    <TouchableOpacity
                        style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
                        onPress={uploadAll}
                        disabled={uploading}
                        activeOpacity={0.8}
                    >
                        {uploading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="cloud-upload" size={20} color="#fff" />
                                <Text style={styles.uploadButtonText}>
                                    Tải lên {selectedImages.length} ảnh
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            )}

            {/* ── Hint when no images selected ── */}
            {selectedImages.length === 0 && (
                <View style={styles.hintContainer}>
                    <Ionicons name="information-circle-outline" size={20} color={COLORS.textMuted} />
                    <Text style={styles.hintText}>
                        Chụp ảnh mới hoặc chọn ảnh từ thư viện để tải lên album
                    </Text>
                </View>
            )}
        </ScrollView>
    );
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 16,
    },

    // Actions
    actionsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    actionCard: {
        flex: 1,
        backgroundColor: COLORS.card,
        borderRadius: 18,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    actionIconCircle: {
        width: 56,
        height: 56,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    actionLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    actionDesc: {
        fontSize: 12,
        color: COLORS.textMuted,
    },

    // Preview
    previewSection: {
        backgroundColor: COLORS.card,
        borderRadius: 18,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    previewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    previewTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },
    clearText: {
        fontSize: 13,
        color: '#dc2626',
        fontWeight: '600',
    },
    imageScroll: {
        gap: 10,
    },
    previewItem: {
        width: 100,
        height: 100,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    removeBtn: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: '#fff',
        borderRadius: 11,
    },
    previewIndex: {
        position: 'absolute',
        bottom: 4,
        left: 4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewIndexText: {
        fontSize: 10,
        color: '#fff',
        fontWeight: '700',
    },

    // Upload
    uploadSection: {
        marginBottom: 16,
    },
    progressContainer: {
        marginBottom: 12,
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        backgroundColor: '#e2e8f0',
        overflow: 'hidden',
        marginBottom: 6,
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
        borderRadius: 3,
    },
    progressText: {
        fontSize: 12,
        color: COLORS.textMuted,
        textAlign: 'center',
    },
    uploadButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: COLORS.primary,
        paddingVertical: 16,
        borderRadius: 14,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    uploadButtonDisabled: {
        opacity: 0.6,
    },
    uploadButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    // Hint
    hintContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 16,
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
    },
    hintText: {
        flex: 1,
        fontSize: 13,
        color: COLORS.textMuted,
        lineHeight: 18,
    },
});
