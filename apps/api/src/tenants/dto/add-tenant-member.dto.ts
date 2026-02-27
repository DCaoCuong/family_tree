/**
 * Add Tenant Member DTO
 */

import { IsEmail, IsIn, IsOptional, IsString, IsUUID } from 'class-validator';

const TENANT_ROLES = ['OWNER', 'ADMIN', 'EDITOR', 'MEMBER', 'GUEST'] as const;

export class AddTenantMemberDto {
    @IsOptional()
    @IsUUID()
    userId?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    @IsIn(TENANT_ROLES)
    role?: (typeof TENANT_ROLES)[number];
}
