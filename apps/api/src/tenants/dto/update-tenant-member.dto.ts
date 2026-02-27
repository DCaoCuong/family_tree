/**
 * Update Tenant Member DTO
 */

import { IsIn, IsString } from 'class-validator';

const TENANT_ROLES = ['OWNER', 'ADMIN', 'EDITOR', 'MEMBER', 'GUEST'] as const;

export class UpdateTenantMemberDto {
    @IsString()
    @IsIn(TENANT_ROLES)
    role: (typeof TENANT_ROLES)[number];
}
