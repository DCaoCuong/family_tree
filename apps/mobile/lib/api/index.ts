/**
 * Barrel export for all API clients.
 * Import from '@/lib/api' for convenient access.
 */
export { default as apiClient, getTenantSlug, setOnUnauthorized } from './client';
export { authApi } from './auth';
export { tenantApi } from './tenant';
export { familyMemberApi } from './family-member';
export { timelineApi } from './timeline';
export { traditionsApi } from './traditions';
export { mediaApi } from './media';
export { albumsApi } from './albums';
export { postsApi } from './posts';
export { notificationApi } from './notification';
export type {
    DeviceRegistrationDto,
    NotificationPreferences,
    NotificationItem,
    NotificationListResponse,
} from './notification';
