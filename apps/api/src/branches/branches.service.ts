/**
 * Branches Service
 * Business logic for branch CRUD and permissions
 */

import { Injectable, NotFoundException, ForbiddenException, Inject } from '@nestjs/common';
import { eq, and, sql, asc } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { branches, branchPermissions, familyMembers, tenantUsers } from '@repo/database/schema';
import { CreateBranchDto, UpdateBranchDto } from './dto';

@Injectable()
export class BranchesService {
    constructor(
        @Inject(DatabaseService)
        private readonly db: DatabaseService
    ) { }

    /**
     * Create a new branch
     */
    async create(tenantId: string, dto: CreateBranchDto) {
        // Get next order if not provided
        let order = dto.order;
        if (order === undefined) {
            const maxOrderResult = await this.db.db
                .select({ maxOrder: sql<number>`COALESCE(MAX(${branches.order}), 0)` })
                .from(branches)
                .where(eq(branches.tenantId, tenantId));
            order = (maxOrderResult[0]?.maxOrder ?? 0) + 1;
        }

        const [branch] = await this.db.db
            .insert(branches)
            .values({
                tenantId,
                name: dto.name,
                description: dto.description,
                order,
            })
            .returning();

        return branch;
    }

    /**
     * Find all branches for a tenant
     */
    async findAll(tenantId: string) {
        const result = await this.db.db
            .select()
            .from(branches)
            .where(eq(branches.tenantId, tenantId))
            .orderBy(asc(branches.order), asc(branches.name));

        return result;
    }

    /**
     * Find one branch by ID
     */
    async findOne(tenantId: string, id: string) {
        const [branch] = await this.db.db
            .select()
            .from(branches)
            .where(and(
                eq(branches.id, id),
                eq(branches.tenantId, tenantId)
            ))
            .limit(1);

        if (!branch) {
            throw new NotFoundException('Branch not found');
        }

        return branch;
    }

    /**
     * Update a branch
     */
    async update(tenantId: string, id: string, dto: UpdateBranchDto) {
        await this.findOne(tenantId, id);

        const [updated] = await this.db.db
            .update(branches)
            .set({
                ...dto,
                updatedAt: new Date(),
            })
            .where(and(
                eq(branches.id, id),
                eq(branches.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete a branch
     */
    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);

        // Check if branch has members
        const membersCount = await this.db.db
            .select({ count: sql<number>`count(*)` })
            .from(familyMembers)
            .where(eq(familyMembers.branchId, id));

        if (Number(membersCount[0]?.count) > 0) {
            throw new ForbiddenException('Cannot delete branch with existing members');
        }

        await this.db.db
            .delete(branches)
            .where(and(
                eq(branches.id, id),
                eq(branches.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    /**
     * Get members in a branch
     */
    async getMembers(tenantId: string, branchId: string, page = 1, limit = 20) {
        await this.findOne(tenantId, branchId);

        const offset = (page - 1) * limit;

        const [members, countResult] = await Promise.all([
            this.db.db
                .select()
                .from(familyMembers)
                .where(and(
                    eq(familyMembers.tenantId, tenantId),
                    eq(familyMembers.branchId, branchId)
                ))
                .orderBy(familyMembers.generation, familyMembers.fullName)
                .limit(limit)
                .offset(offset),
            this.db.db
                .select({ count: sql<number>`count(*)` })
                .from(familyMembers)
                .where(and(
                    eq(familyMembers.tenantId, tenantId),
                    eq(familyMembers.branchId, branchId)
                )),
        ]);

        const total = Number(countResult[0]?.count ?? 0);

        return {
            data: members,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get branch permissions for a user
     */
    async getPermissions(branchId: string, tenantUserId: string) {
        const [permission] = await this.db.db
            .select()
            .from(branchPermissions)
            .where(and(
                eq(branchPermissions.branchId, branchId),
                eq(branchPermissions.tenantUserId, tenantUserId)
            ))
            .limit(1);

        return permission || { canEdit: false, canDelete: false, canInvite: false };
    }

    /**
     * Set branch permissions for a user
     */
    async setPermissions(
        branchId: string,
        tenantUserId: string,
        permissions: { canEdit?: boolean; canDelete?: boolean; canInvite?: boolean }
    ) {
        // Check if permission exists
        const existing = await this.db.db
            .select()
            .from(branchPermissions)
            .where(and(
                eq(branchPermissions.branchId, branchId),
                eq(branchPermissions.tenantUserId, tenantUserId)
            ))
            .limit(1);

        if (existing[0]) {
            // Update existing
            const [updated] = await this.db.db
                .update(branchPermissions)
                .set(permissions)
                .where(eq(branchPermissions.id, existing[0].id))
                .returning();
            return updated;
        } else {
            // Create new
            const [created] = await this.db.db
                .insert(branchPermissions)
                .values({
                    branchId,
                    tenantUserId,
                    canEdit: permissions.canEdit ?? false,
                    canDelete: permissions.canDelete ?? false,
                    canInvite: permissions.canInvite ?? false,
                })
                .returning();
            return created;
        }
    }

    /**
     * Reorder branches
     */
    async reorder(tenantId: string, branchIds: string[]) {
        // Update order for each branch
        const updates = branchIds.map((id, index) =>
            this.db.db
                .update(branches)
                .set({ order: index, updatedAt: new Date() })
                .where(and(
                    eq(branches.id, id),
                    eq(branches.tenantId, tenantId)
                ))
        );

        await Promise.all(updates);

        return this.findAll(tenantId);
    }
}
