import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../../config/env';

const apiClient = axios.create({
    baseURL: API_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor: Add auth token
apiClient.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('auth_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Response interceptor: Handle 401
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Clear stored credentials
            await SecureStore.deleteItemAsync('auth_token');
            await SecureStore.deleteItemAsync('tenant_id');
            await SecureStore.deleteItemAsync('tenant_slug');

            // Trigger store logout via callback
            if (onUnauthorized) {
                onUnauthorized();
            }
        }
        return Promise.reject(error);
    }
);

// Callback for 401 events — set by the auth store
let onUnauthorized: (() => void) | null = null;

export function setOnUnauthorized(callback: () => void) {
    onUnauthorized = callback;
}

/**
 * Get the current tenant slug from SecureStore.
 * Used by domain API clients to build tenant-scoped URLs.
 */
export async function getTenantSlug(): Promise<string> {
    const slug = await SecureStore.getItemAsync('tenant_slug');
    if (!slug) {
        throw new Error('No tenant selected. Please select a family first.');
    }
    return slug;
}

export default apiClient;
