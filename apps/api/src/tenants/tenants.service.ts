/**
 * Tenants Service
 * Handles tenant operations with Drizzle
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { tenants, tenantUsers, users } from '@repo/database/schema';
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
        const existing = await this.databaseService.db
            .select()
            .from(tenantUsers)
            .where(and(
                eq(tenantUsers.tenantId, tenantId),
                eq(tenantUsers.userId, userId)
            ))
            .limit(1);

        if (existing[0]) {
            return existing[0];
        }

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
     * Get tenant members with user details
     */
    async getMembers(tenantId: string) {
        return await this.databaseService.db
            .select({
                id: tenantUsers.id,
                role: tenantUsers.role,
                createdAt: tenantUsers.createdAt,
                user: {
                    id: users.id,
                    name: users.name,
                    email: users.email,
                    avatar: users.avatar,
                },
            })
            .from(tenantUsers)
            .innerJoin(users, eq(tenantUsers.userId, users.id))
            .where(eq(tenantUsers.tenantId, tenantId));
    }

    /**
     * Update member role
     */
    async updateMember(tenantId: string, userId: string, role: string) {
        const [membership] = await this.databaseService.db
            .update(tenantUsers)
            .set({
                role: role as 'OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'GUEST',
            })
            .where(and(
                eq(tenantUsers.tenantId, tenantId),
                eq(tenantUsers.userId, userId)
            ))
            .returning();

        if (!membership) {
            throw new NotFoundException('Membership not found');
        }

        return membership;
    }

    /**
     * Remove member from tenant
     */
    async removeMember(tenantId: string, userId: string) {
        // Prevention: Check if user is not the last owner? (Business logic)

        const [result] = await this.databaseService.db
            .delete(tenantUsers)
            .where(and(
                eq(tenantUsers.tenantId, tenantId),
                eq(tenantUsers.userId, userId)
            ))
            .returning();

        if (!result) {
            throw new NotFoundException('Membership not found');
        }

        return { success: true };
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
