import type { LoginDto, RegisterDto, LoginResponse, User } from '@repo/shared/types';
import apiClient from './client';
import * as SecureStore from 'expo-secure-store';

export const authApi = {
    async login(data: LoginDto): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>('/auth/login', data);
        const { access_token, user } = response.data;

        await SecureStore.setItemAsync('auth_token', access_token);

        if (user?.tenantId) {
            await SecureStore.setItemAsync('tenant_id', user.tenantId);
        }
        return response.data;
    },

    async register(data: RegisterDto): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>('/auth/register', data);
        const { access_token, user } = response.data;

        await SecureStore.setItemAsync('auth_token', access_token);

        if (user?.tenantId) {
            await SecureStore.setItemAsync('tenant_id', user.tenantId);
        }
        return response.data;
    },

    async logout() {
        await SecureStore.deleteItemAsync('auth_token');
        await SecureStore.deleteItemAsync('tenant_id');
        await SecureStore.deleteItemAsync('tenant_slug');
    },

    async getProfile(): Promise<User> {
        const response = await apiClient.get<User>('/auth/me');
        return response.data;
    },
};
