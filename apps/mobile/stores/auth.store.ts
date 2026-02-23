import { create } from 'zustand';
import type { User } from '@repo/shared/types';
import { authApi } from '@/lib/api/auth';
import { setOnUnauthorized } from '@/lib/api/client';
import * as SecureStore from 'expo-secure-store';

interface AuthStore {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    loadUser: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => {
    // Wire up the 401 interceptor to trigger store logout
    setOnUnauthorized(() => {
        set({ user: null, isAuthenticated: false, isLoading: false });
    });

    return {
        user: null,
        isAuthenticated: false,
        isLoading: true, // Default true to check session on mount
        error: null,

        login: async (email, password) => {
            set({ isLoading: true, error: null });
            try {
                const data = await authApi.login({ email, password });
                set({ user: data.user, isAuthenticated: true });
            } catch (error: any) {
                set({
                    error: error.response?.data?.message || 'Đăng nhập thất bại',
                    isAuthenticated: false,
                });
                throw error;
            } finally {
                set({ isLoading: false });
            }
        },

        logout: async () => {
            set({ isLoading: true, error: null });
            try {
                // Unregister push notification token
                try {
                    const { useNotificationStore } = await import('@/stores/notification.store');
                    await useNotificationStore.getState().teardown();
                } catch (e) {
                    console.warn('Failed to teardown notifications on logout:', e);
                }

                await authApi.logout();
            } catch (error) {
                console.error('Logout failed:', error);
            } finally {
                // Always clear state, even on error
                set({ user: null, isAuthenticated: false, isLoading: false });
            }
        },

        loadUser: async () => {
            set({ isLoading: true, error: null });
            try {
                // Check if we have a stored token before calling the API
                const token = await SecureStore.getItemAsync('auth_token');
                if (!token) {
                    set({ user: null, isAuthenticated: false, isLoading: false });
                    return;
                }

                const user = await authApi.getProfile();
                set({ user, isAuthenticated: true });
            } catch (error) {
                set({ user: null, isAuthenticated: false });
            } finally {
                set({ isLoading: false });
            }
        },

        clearError: () => set({ error: null }),
    };
});
