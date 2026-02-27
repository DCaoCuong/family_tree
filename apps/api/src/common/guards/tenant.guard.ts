/**
 * Tenant Guard
 * Validates tenant context from JWT and URL
 */

import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    NotFoundException,
    Inject,
} from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DatabaseService } from '../../database/database.service';
import { tenants, tenantUsers } from '@repo/database/schema';

@Injectable()
export class TenantGuard implements CanActivate {
    constructor(
        @Inject(DatabaseService)
        private readonly databaseService: DatabaseService
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Get tenant from URL param or header
        const tenantSlug =
            request.params.tenantSlug ||
            request.headers['x-tenant-slug'];

        if (!tenantSlug) {
            throw new ForbiddenException('Tenant context required');
        }

        console.log('DEBUG: TenantGuard slug:', tenantSlug);
        const tenantResult = await this.databaseService.db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, tenantSlug))
            .limit(1);

        const tenant = tenantResult[0];
        console.log('DEBUG: TenantGuard found tenant:', tenant?.id);

        if (!tenant) {
            throw new NotFoundException('Tenant not found');
        }

        // Check if user has access to this tenant
        if (user?.sub) {
            const membershipResult = await this.databaseService.db
                .select()
                .from(tenantUsers)
                .where(
                    and(
                        eq(tenantUsers.tenantId, tenant.id),
                        eq(tenantUsers.userId, user.sub)
                    )
                )
                .limit(1);

            const membership = membershipResult[0];

            if (!membership) {
                throw new ForbiddenException('User not a member of this tenant');
            }

            // Attach tenant info to request
            request.tenant = tenant;
            request.tenantMembership = membership;
        }

        request.tenant = tenant;
        return true;
    }
}
