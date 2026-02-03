// API Endpoints
export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        REFRESH: '/auth/refresh',
        LOGOUT: '/auth/logout',
        ME: '/auth/me',
    },
    TENANTS: {
        BASE: '/tenants',
        BY_ID: (id: string) => `/tenants/${id}`,
        BY_SLUG: (slug: string) => `/tenants/slug/${slug}`,
    },
    MEMBERS: {
        BASE: '/members',
        BY_ID: (id: string) => `/members/${id}`,
        TREE: '/members/tree',
        SEARCH: '/members/search',
    },
    BRANCHES: {
        BASE: '/branches',
        BY_ID: (id: string) => `/branches/${id}`,
    },
    TIMELINE: {
        BASE: '/timeline',
        BY_ID: (id: string) => `/timeline/${id}`,
    },
    TRADITIONS: {
        BASE: '/traditions',
        BY_ID: (id: string) => `/traditions/${id}`,
    },
    ALBUMS: {
        BASE: '/albums',
        BY_ID: (id: string) => `/albums/${id}`,
    },
    MEDIA: {
        UPLOAD: '/media/upload',
        BY_ID: (id: string) => `/media/${id}`,
    },
    POSTS: {
        BASE: '/posts',
        BY_ID: (id: string) => `/posts/${id}`,
        BY_SLUG: (slug: string) => `/posts/slug/${slug}`,
    },
    SEARCH: {
        GLOBAL: '/search',
        MEMBERS: '/search/members',
    },
} as const;

// Pagination defaults
export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
} as const;

// Upload limits
export const UPLOAD = {
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/webm'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf'],
} as const;

// Validation
export const VALIDATION = {
    PASSWORD_MIN_LENGTH: 8,
    NAME_MAX_LENGTH: 100,
    BIO_MAX_LENGTH: 5000,
    TITLE_MAX_LENGTH: 200,
} as const;

// Vietnamese months (lunar)
export const LUNAR_MONTHS = [
    'Tháng Giêng',
    'Tháng Hai',
    'Tháng Ba',
    'Tháng Tư',
    'Tháng Năm',
    'Tháng Sáu',
    'Tháng Bảy',
    'Tháng Tám',
    'Tháng Chín',
    'Tháng Mười',
    'Tháng Mười Một',
    'Tháng Chạp',
] as const;

// Role permissions
export const ROLE_PERMISSIONS = {
    OWNER: ['*'],
    ADMIN: ['read', 'write', 'delete', 'invite', 'settings'],
    EDITOR: ['read', 'write'],
    MEMBER: ['read'],
    GUEST: ['read:limited'],
} as const;
