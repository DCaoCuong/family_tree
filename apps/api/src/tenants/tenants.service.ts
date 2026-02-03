/**
 * Tenants Service
 * Handles tenant operations with Drizzle
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { tenants, tenantUsers } from '@repo/database/schema';
import { slugify } from '@repo/shared';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantsService {
    constructor(private readonly databaseService: DatabaseService) { }

    /**
     * Create a new tenant (family)
     */
    async create(dto: CreateTenantDto, ownerId: string) {
        // Generate slug from name
        const slug = slugify(dto.name);

        // Create tenant
        const [tenant] = await this.databaseService.db
            .insert(tenants)
            .values({
                name: dto.name,
                slug,
                plan: 'FREE',
            })
            .returning();

        // Add owner as first member
        await this.databaseService.db.insert(tenantUsers).values({
            tenantId: tenant.id,
            userId: ownerId,
            role: 'OWNER',
        });

        return tenant;
    }

    /**
     * Find tenant by ID
     */
    async findById(id: string) {
        const result = await this.databaseService.db
            .select()
            .from(tenants)
            .where(eq(tenants.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Find tenant by slug
     */
    async findBySlug(slug: string) {
        const result = await this.databaseService.db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, slug))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Get all tenants for a user
     */
    async findByUserId(userId: string) {
        const memberships = await this.databaseService.db
            .select({
                tenant: tenants,
                role: tenantUsers.role,
            })
            .from(tenantUsers)
            .innerJoin(tenants, eq(tenantUsers.tenantId, tenants.id))
            .where(eq(tenantUsers.userId, userId));

        return memberships;
    }

    /**
     * Add a user to tenant
     */
    async addMember(tenantId: string, userId: string, role: string = 'MEMBER') {
        const [membership] = await this.databaseService.db
            .insert(tenantUsers)
            .values({
                tenantId,
                userId,
                role: role as 'OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'GUEST',
            })
            .returning();

        return membership;
    }

    /**
     * Get tenant members
     */
    async getMembers(tenantId: string) {
        return await this.databaseService.db
            .select()
            .from(tenantUsers)
            .where(eq(tenantUsers.tenantId, tenantId));
    }

    /**
     * Update tenant
     */
    async update(id: string, data: Partial<CreateTenantDto>) {
        const [tenant] = await this.databaseService.db
            .update(tenants)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(tenants.id, id))
            .returning();

        if (!tenant) {
            throw new NotFoundException('Tenant not found');
        }

        return tenant;
    }
}
