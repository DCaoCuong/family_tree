/**
 * Notification List Screen.
 * Shows the user's notification history with the ability to mark
 * individual items or all as read.
 */
import React, { useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
    useNotifications,
    useMarkNotificationAsRead,
    useMarkAllNotificationsAsRead,
} from '@/lib/hooks/useNotifications';
import type { NotificationItem } from '@/lib/api/notification';

// ============================================
// Notification type → icon mapping
// ============================================

function getNotificationIcon(
    type?: string,
): string {
    switch (type) {
        case 'new_member':
            return 'person-add';
        case 'timeline_event':
            return 'time';
        case 'tradition_reminder':
            return 'calendar';
        case 'new_post':
            return 'newspaper';
        case 'new_media':
        case 'new_album':
            return 'images';
        case 'new_comment':
            return 'chatbubble';
        default:
            return 'notifications';
    }
}

function getNotificationColor(type?: string): string {
    switch (type) {
        case 'new_member':
            return '#10b981';
        case 'timeline_event':
            return '#3b82f6';
        case 'tradition_reminder':
            return '#f59e0b';
        case 'new_post':
            return '#8b5cf6';
        case 'new_media':
        case 'new_album':
            return '#ec4899';
        case 'new_comment':
            return '#06b6d4';
        default:
            return '#6b7280';
    }
}

// ============================================
// Notification Row Component
// ============================================

function NotificationRow({
    item,
    onPress,
}: {
    item: NotificationItem;
    onPress: (item: NotificationItem) => void;
}) {
    const icon = getNotificationIcon(item.type);
    const iconColor = getNotificationColor(item.type);
    const timeAgo = formatDistanceToNow(new Date(item.createdAt), {
        addSuffix: true,
        locale: vi,
    });

    return (
        <TouchableOpacity
            style={[styles.row, !item.read && styles.rowUnread]}
            onPress={() => onPress(item)}
            activeOpacity={0.7}
        >
            <View
                style={[
                    styles.iconContainer,
                    { backgroundColor: `${iconColor}15` } as any,
                ]}
            >
                <Ionicons name={icon as any} size={22} color={iconColor} />
            </View>

            <View style={styles.textContainer}>
                <Text
                    style={[styles.title, !item.read && styles.titleUnread]}
                    numberOfLines={1}
                >
                    {item.title}
                </Text>
                <Text style={styles.body} numberOfLines={2}>
                    {item.body}
                </Text>
                <Text style={styles.time}>{timeAgo}</Text>
            </View>

            {!item.read && <View style={styles.unreadDot} />}
        </TouchableOpacity>
    );
}

// ============================================
// Main Screen Component
// ============================================

export default function NotificationsScreen() {
    const { data, isLoading, refetch, isRefetching } = useNotifications({
        page: 1,
        limit: 50,
    });

    const markAsReadMutation = useMarkNotificationAsRead();
    const markAllAsReadMutation = useMarkAllNotificationsAsRead();

    const handleNotificationPress = useCallback(
        (item: NotificationItem) => {
            // Mark as read
            if (!item.read) {
                markAsReadMutation.mutate(item.id);
            }

            // Navigate based on notification type
            const notificationData = item.data ?? {};
            const type = item.type;

            switch (type) {
                case 'new_member':
                    if (notificationData.memberId) {
                        router.push(
                            `/(tabs)/family-tree/${notificationData.memberId}`,
                        );
                    }
                    break;
                case 'timeline_event':
                    if (notificationData.eventId) {
                        router.push(
                            `/(tabs)/timeline/${notificationData.eventId}`,
                        );
                    }
                    break;
                case 'new_album':
                case 'new_media':
                    if (notificationData.albumId) {
                        router.push(
                            `/(tabs)/albums/${notificationData.albumId}`,
                        );
                    } else {
                        router.push('/(tabs)/albums');
                    }
                    break;
                default:
                    break;
            }
        },
        [markAsReadMutation],
    );

    const handleMarkAllRead = useCallback(() => {
        markAllAsReadMutation.mutate();
    }, [markAllAsReadMutation]);

    const hasUnread = data?.data?.some((n) => !n.read);

    const renderItem = useCallback(
        ({ item }: { item: NotificationItem }) => (
            <NotificationRow item={item} onPress={handleNotificationPress} />
        ),
        [handleNotificationPress],
    );

    const renderEmpty = useCallback(
        () => (
            <View style={styles.emptyContainer}>
                <Ionicons
                    name="notifications-outline"
                    size={64}
                    color="#d1d5db"
                />
                <Text style={styles.emptyTitle}>Chưa có thông báo</Text>
                <Text style={styles.emptyDescription}>
                    Bạn sẽ nhận được thông báo khi có cập nhật mới trong gia
                    đình.
                </Text>
            </View>
        ),
        [],
    );

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Thông báo',
                    headerLeft: () => (
                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={styles.headerButton}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={24}
                                color="#1f2937"
                            />
                        </TouchableOpacity>
                    ),
                    headerRight: () =>
                        hasUnread ? (
                            <TouchableOpacity
                                onPress={handleMarkAllRead}
                                style={styles.headerButton}
                                disabled={markAllAsReadMutation.isPending}
                            >
                                <Text style={styles.markAllReadText}>
                                    Đánh dấu tất cả
                                </Text>
                            </TouchableOpacity>
                        ) : null,
                }}
            />

            {isLoading ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color="#2563eb" />
                </View>
            ) : (
                <FlatList
                    data={data?.data ?? []}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    ListEmptyComponent={renderEmpty}
                    contentContainerStyle={
                        data?.data?.length === 0
                            ? styles.emptyListContainer
                            : undefined
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={refetch}
                            tintColor="#2563eb"
                        />
                    }
                    ItemSeparatorComponent={() => (
                        <View style={styles.separator} />
                    )}
                    style={styles.list}
                />
            )}
        </>
    );
}

// ============================================
// Styles
// ============================================

const styles = StyleSheet.create({
    list: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    headerButton: {
        padding: 4,
    },
    markAllReadText: {
        fontSize: 14,
        color: '#2563eb',
        fontWeight: '600',
    },

    // ---- Row ----
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 12,
    },
    rowUnread: {
        backgroundColor: '#eff6ff',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '500',
        color: '#374151',
    },
    titleUnread: {
        fontWeight: '700',
        color: '#111827',
    },
    body: {
        fontSize: 13,
        color: '#6b7280',
        marginTop: 2,
        lineHeight: 18,
    },
    time: {
        fontSize: 12,
        color: '#9ca3af',
        marginTop: 4,
    },
    unreadDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#2563eb',
        marginTop: 6,
    },
    separator: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginLeft: 68,
    },

    // ---- Empty State ----
    emptyListContainer: {
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        paddingVertical: 80,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#374151',
        marginTop: 16,
    },
    emptyDescription: {
        fontSize: 14,
        color: '#9ca3af',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },

    // ---- Loader ----
    loaderContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
    },
});
