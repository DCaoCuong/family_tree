// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: PaginationMeta;
}

export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

// ============================================
// Auth Types
// ============================================

export interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    name: string;
    role: Role;
    tenantId?: string;
    createdAt: string;
    updatedAt: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface RegisterDto {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    name: string;
}

export interface LoginResponse {
    access_token: string;
    user: User;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface JwtPayload {
    sub: string; // userId
    email: string;
    tenantId?: string;
    role?: Role;
}

export type Role = 'OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'GUEST';

// ============================================
// Family Member Types
// ============================================

export interface FamilyMemberDto {
    id: string;
    fullName: string;
    birthName?: string;
    alias?: string;
    posthumousName?: string;
    gender: Gender;
    generation: number;
    birthDate?: string;
    birthDateLunar?: string;
    deathDate?: string;
    deathDateLunar?: string;
    birthPlace?: string;
    birthLatitude?: number;
    birthLongitude?: number;
    currentPlace?: string;
    currentLatitude?: number;
    currentLongitude?: number;
    occupation?: string;
    biography?: string;
    avatar?: string;
    fatherId?: string;
    motherId?: string;
    spouseId?: string;
    branchId?: string;
}

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface CreateMemberDto {
    fullName: string;
    birthName?: string;
    alias?: string;
    posthumousName?: string;
    gender: Gender;
    generation: number;
    birthDate?: string;
    birthDateLunar?: string;
    birthPlace?: string;
    birthLatitude?: number;
    birthLongitude?: number;
    currentPlace?: string;
    currentLatitude?: number;
    currentLongitude?: number;
    occupation?: string;
    biography?: string;
    fatherId?: string;
    motherId?: string;
    branchId?: string;
}

export interface UpdateMemberDto extends Partial<CreateMemberDto> {
    id: string;
}

// ============================================
// Branch Types
// ============================================

export interface BranchDto {
    id: string;
    name: string;
    description?: string;
    order: number;
    memberCount?: number;
}

// ============================================
// Timeline Types
// ============================================

export interface TimelineEventDto {
    id: string;
    title: string;
    description?: string;
    eventType: EventType;
    eventDate: string;
    eventDateLunar?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
    importance: number;
    memberId?: string;
    memberName?: string;
}

export type EventType = 'BIRTH' | 'DEATH' | 'MARRIAGE' | 'ACHIEVEMENT' | 'MIGRATION' | 'HISTORICAL' | 'OTHER';

// ============================================
// Tradition Types
// ============================================

export interface TraditionDto {
    id: string;
    title: string;
    description?: string;
    category: TraditionCategory;
    recurringDate?: string;
}

export type TraditionCategory = 'FESTIVAL' | 'CEREMONY' | 'CUISINE' | 'CRAFT' | 'RULE' | 'OTHER';

// ============================================
// Media & Album Types
// ============================================

export interface MediaDto {
    id: string;
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    width?: number;
    height?: number;
    caption?: string;
}

export interface AlbumDto {
    id: string;
    title: string;
    description?: string;
    coverImage?: string;
    visibility: Visibility;
    mediaCount?: number;
}

export type Visibility = 'PRIVATE' | 'BRANCH' | 'FAMILY' | 'PUBLIC';

// ============================================
// Post Types
// ============================================

export interface PostDto {
    id: string;
    title: string;
    content: string;
    excerpt?: string;
    slug: string;
    visibility: Visibility;
    published: boolean;
    publishedAt?: string;
    author: {
        id: string;
        name: string;
        avatar?: string;
    };
}

// ============================================
// Tenant Types
// ============================================

export interface TenantDto {
    id: string;
    name: string;
    slug: string;
    domain?: string;
    plan: Plan;
}

export type Plan = 'FREE' | 'PREMIUM' | 'ENTERPRISE';
