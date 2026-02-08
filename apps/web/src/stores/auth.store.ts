import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api/client';

export interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    tenantId?: string;
    createdAt: string;
    updatedAt: string;
}

interface LoginResponse {
    access_token: string;
    user: User;
}

interface RegisterDto {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;
}

interface AuthActions {
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterDto) => Promise<void>;
    logout: () => void;
    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    clearError: () => void;
    checkAuth: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            // State
            user: null,
            token: null,
            isLoading: false,
            error: null,

            // Actions
            login: async (email: string, password: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<LoginResponse>('/auth/login', {
                        email,
                        password,
                    });

                    // Store token in localStorage for apiClient
                    localStorage.setItem('auth_token', response.access_token);

                    set({
                        user: response.user,
                        token: response.access_token,
                        isLoading: false,
                        error: null,
                    });
                } catch (error) {
                    const message = error instanceof Error ? error.message : 'Đăng nhập thất bại';
                    set({ isLoading: false, error: message });
                    throw error;
                }
            },

            register: async (data: RegisterDto) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<LoginResponse>('/auth/register', data);

                    // Store token in localStorage for apiClient
                    localStorage.setItem('auth_token', response.access_token);

                    set({
                        user: response.user,
                        token: response.access_token,
                        isLoading: false,
                        error: null,
                    });
                } catch (error) {
                    const message = error instanceof Error ? error.message : 'Đăng ký thất bại';
                    set({ isLoading: false, error: message });
                    throw error;
                }
            },

            logout: () => {
                localStorage.removeItem('auth_token');
                set({ user: null, token: null, error: null });
            },

            setUser: (user: User | null) => set({ user }),

            setToken: (token: string | null) => {
                if (token) {
                    localStorage.setItem('auth_token', token);
                } else {
                    localStorage.removeItem('auth_token');
                }
                set({ token });
            },

            clearError: () => set({ error: null }),

            checkAuth: async () => {
                const token = get().token;
                if (!token) return;

                try {
                    const user = await api.get<User>('/auth/profile');
                    set({ user });
                } catch {
                    // Token invalid, logout
                    get().logout();
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ token: state.token, user: state.user }),
        }
    )
);
