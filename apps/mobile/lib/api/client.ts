import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../../config/env';

const apiClient = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});

// Request interceptor: Add auth token
apiClient.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('auth_token');
    const tenantId = await SecureStore.getItemAsync('tenant_id');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (tenantId) {
        config.headers['X-Tenant-Id'] = tenantId;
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

            // Trigger store logout via global event
            // The auth store listens for this in the root layout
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

export default apiClient;
