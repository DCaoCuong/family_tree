/**
 * Type-safe API client with fetch wrapper
 * Handles authentication, error handling, and base URL configuration
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api';

export interface ApiError {
    message: string;
    statusCode: number;
    error?: string;
}

export class ApiClientError extends Error {
    statusCode: number;
    error?: string;

    constructor(apiError: ApiError) {
        super(apiError.message);
        this.name = 'ApiClientError';
        this.statusCode = apiError.statusCode;
        this.error = apiError.error;
    }
}

/**
 * Get auth token from cookie or localStorage
 */
function getAuthToken(): string | null {
    if (typeof window === 'undefined') {
        return null;
    }
    return localStorage.getItem('auth_token');
}

/**
 * Type-safe API client
 * @param endpoint - API endpoint path (e.g., '/auth/login')
 * @param options - Fetch options
 * @returns Parsed JSON response
 */
export async function apiClient<T>(
    endpoint: string,
    options?: RequestInit & {
        skipAuth?: boolean;
    }
): Promise<T> {
    const { skipAuth = false, ...fetchOptions } = options || {};

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(fetchOptions.headers || {}),
    };

    // Add authorization header if token exists and skipAuth is false
    if (!skipAuth) {
        const token = getAuthToken();
        if (token) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }
    }

    let finalEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

    // Automatically prepend tenant slug for non-system requests if not already present
    const systemRoutes = ['/auth', '/tenants', '/users'];
    const isSystemRoute = systemRoutes.some(route => finalEndpoint.startsWith(route));

    // Default tenant for POC
    const defaultTenant = 'ho-nguyen-van-chi-ca';

    if (!isSystemRoute && !finalEndpoint.includes(defaultTenant)) {
        finalEndpoint = `/${defaultTenant}${finalEndpoint}`;
    }

    const url = `${API_BASE_URL}${finalEndpoint}`;

    const response = await fetch(url, {
        ...fetchOptions,
        headers,
    });

    // Handle no content response
    if (response.status === 204) {
        return undefined as T;
    }

    const data = await response.json();

    if (!response.ok) {
        throw new ApiClientError({
            message: data.message || 'An error occurred',
            statusCode: response.status,
            error: data.error,
        });
    }

    return data as T;
}

/**
 * Shorthand methods for common HTTP methods
 */
export const api = {
    get: <T>(endpoint: string, options?: RequestInit) =>
        apiClient<T>(endpoint, { ...options, method: 'GET' }),

    post: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
        apiClient<T>(endpoint, {
            ...options,
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        }),

    put: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
        apiClient<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        }),

    patch: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
        apiClient<T>(endpoint, {
            ...options,
            method: 'PATCH',
            body: body ? JSON.stringify(body) : undefined,
        }),

    delete: <T>(endpoint: string, options?: RequestInit) =>
        apiClient<T>(endpoint, { ...options, method: 'DELETE' }),
};

export default api;
