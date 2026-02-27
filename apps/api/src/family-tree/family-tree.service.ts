/**
 * Family Tree Service
 * Business logic for family member CRUD and relationships
 */

import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { eq, and, like, sql, or } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { familyMembers, branches } from '@repo/database/schema';
import { CreateFamilyMemberDto, UpdateFamilyMemberDto, QueryFamilyMemberDto } from './dto';

@Injectable()
export class FamilyTreeService {
    constructor(
        @Inject(DatabaseService)
        private readonly db: DatabaseService
    ) { }

    /**
     * Create a new family member
     */
    async create(tenantId: string, dto: CreateFamilyMemberDto) {
        // Calculate path based on parent
        let path = '/';
        if (dto.fatherId) {
            const father = await this.db.db
                .select({ path: familyMembers.path, id: familyMembers.id })
                .from(familyMembers)
                .where(and(
                    eq(familyMembers.id, dto.fatherId),
                    eq(familyMembers.tenantId, tenantId)
                ))
                .limit(1);

            if (father[0]) {
                path = `${father[0].path}${father[0].id}/`;
            }
        }

        const [member] = await this.db.db
            .insert(familyMembers)
            .values({
                tenantId,
                fullName: dto.fullName,
                birthName: dto.birthName,
                alias: dto.alias,
                posthumousName: dto.posthumousName,
                gender: dto.gender,
                generation: dto.generation,
                birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
                birthDateLunar: dto.birthDateLunar,
                deathDate: dto.deathDate ? new Date(dto.deathDate) : undefined,
                deathDateLunar: dto.deathDateLunar,
                birthPlace: dto.birthPlace,
                currentPlace: dto.currentPlace,
                occupation: dto.occupation,
                biography: dto.biography,
                avatar: dto.avatar,
                branchId: dto.branchId,
                fatherId: dto.fatherId,
                motherId: dto.motherId,
                spouseId: dto.spouseId,
                path,
            })
            .returning();

        return member;
    }

    /**
     * Find all family members with pagination
     */
    async findAll(tenantId: string, query: QueryFamilyMemberDto) {
        const { search, branchId, generation, page = 1, limit = 20 } = query;
        const offset = (page - 1) * limit;

        // Build conditions
        const conditions = [eq(familyMembers.tenantId, tenantId)];

        if (branchId) {
            conditions.push(eq(familyMembers.branchId, branchId));
        }

        if (generation) {
            conditions.push(eq(familyMembers.generation, generation));
        }

        if (search) {
            conditions.push(
                or(
                    like(familyMembers.fullName, `%${search}%`),
                    like(familyMembers.birthName, `%${search}%`),
                    like(familyMembers.alias, `%${search}%`)
                )!
            );
        }

        const [members, countResult] = await Promise.all([
            this.db.db
                .select()
                .from(familyMembers)
                .where(and(...conditions))
                .orderBy(familyMembers.generation, familyMembers.fullName)
                .limit(limit)
                .offset(offset),
            this.db.db
                .select({ count: sql<number>`count(*)` })
                .from(familyMembers)
                .where(and(...conditions)),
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
     * Find one family member by ID
     */
    async findOne(tenantId: string, id: string) {
        const [member] = await this.db.db
            .select()
            .from(familyMembers)
            .where(and(
                eq(familyMembers.id, id),
                eq(familyMembers.tenantId, tenantId)
            ))
            .limit(1);

        if (!member) {
            throw new NotFoundException('Family member not found');
        }

        return member;
    }

    /**
     * Update a family member
     */
    async update(tenantId: string, id: string, dto: UpdateFamilyMemberDto) {
        // Check member exists
        await this.findOne(tenantId, id);

        const [updated] = await this.db.db
            .update(familyMembers)
            .set({
                ...dto,
                birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
                deathDate: dto.deathDate ? new Date(dto.deathDate) : undefined,
                updatedAt: new Date(),
            })
            .where(and(
                eq(familyMembers.id, id),
                eq(familyMembers.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete a family member
     */
    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);

        await this.db.db
            .delete(familyMembers)
            .where(and(
                eq(familyMembers.id, id),
                eq(familyMembers.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    /**
     * Get ancestors using materialized path
     */
    async getAncestors(tenantId: string, id: string) {
        const member = await this.findOne(tenantId, id);

        // Parse path to get ancestor IDs
        const ancestorIds = member.path
            .split('/')
            .filter((s: string) => s.length > 0);

        if (ancestorIds.length === 0) {
            return [];
        }

        // Fetch all ancestors
        const ancestors = await this.db.db
            .select()
            .from(familyMembers)
            .where(and(
                eq(familyMembers.tenantId, tenantId),
                sql`${familyMembers.id} = ANY(${ancestorIds})`
            ))
            .orderBy(familyMembers.generation);

        return ancestors;
    }

    /**
     * Get descendants using materialized path pattern
     */
    async getDescendants(tenantId: string, id: string) {
        const member = await this.findOne(tenantId, id);

        // Find all members whose path starts with current member's path + id
        const descendantPath = `${member.path}${member.id}/%`;

        const descendants = await this.db.db
            .select()
            .from(familyMembers)
            .where(and(
                eq(familyMembers.tenantId, tenantId),
                like(familyMembers.path, descendantPath)
            ))
            .orderBy(familyMembers.generation);

        return descendants;
    }

    /**
     * Get children (direct descendants)
     */
    async getChildren(tenantId: string, id: string) {
        await this.findOne(tenantId, id);

        const children = await this.db.db
            .select()
            .from(familyMembers)
            .where(and(
                eq(familyMembers.tenantId, tenantId),
                or(
                    eq(familyMembers.fatherId, id),
                    eq(familyMembers.motherId, id)
                )
            ))
            .orderBy(familyMembers.birthDate);

        return children;
    }

    /**
     * Get siblings (same father or mother)
     */
    async getSiblings(tenantId: string, id: string) {
        const member = await this.findOne(tenantId, id);

        const conditions = [
            eq(familyMembers.tenantId, tenantId),
            sql`${familyMembers.id} != ${id}`,
        ];

        // Find by same father or mother
        if (member.fatherId || member.motherId) {
            const parentConditions = [];
            if (member.fatherId) {
                parentConditions.push(eq(familyMembers.fatherId, member.fatherId));
            }
            if (member.motherId) {
                parentConditions.push(eq(familyMembers.motherId, member.motherId));
            }
            conditions.push(or(...parentConditions)!);
        } else {
            return []; // No parents = no siblings
        }

        const siblings = await this.db.db
            .select()
            .from(familyMembers)
            .where(and(...conditions))
            .orderBy(familyMembers.birthDate);

        return siblings;
    }

    /**
     * Get family tree structure (hierarchical)
     */
    async getTree(tenantId: string, rootId?: string, maxGenerations = 5) {
        let rootPathCondition = sql`1=1`;
        let rootNode: any = null;

        if (rootId) {
            const root = await this.findOne(tenantId, rootId);
            const rootPath = `${root.path}${root.id}/`;
            rootPathCondition = or(
                eq(familyMembers.id, rootId),
                like(familyMembers.path, `${rootPath}%`)
            )!;
            rootNode = root;
        }

        try {
            console.log('DEBUG: getTree for tenantId:', tenantId);
            const members = await this.db.db
                .select()
                .from(familyMembers)
                .where(and(
                    eq(familyMembers.tenantId, tenantId),
                    rootPathCondition
                ))
                .orderBy(familyMembers.generation, familyMembers.fullName)
                .limit(1000);

            if (members.length === 0) {
                return {
                    root: null,
                    totalMembers: 0,
                    maxGeneration: 0,
                };
            }

            // Build a map of members by ID
            const memberMap = new Map<string, any>();
            let minGen = Infinity;
            let maxGen = -Infinity;

            members.forEach(member => {
                memberMap.set(member.id, { ...member, children: [], spouses: [] });
                if (member.generation < minGen) minGen = member.generation;
                if (member.generation > maxGen) maxGen = member.generation;
            });

            // Find root if not provided
            if (!rootNode) {
                // Pick first member with minimum generation as root
                rootNode = members.find(m => m.generation === minGen);
            }

            if (!rootNode) {
                return { root: null, totalMembers: 0, maxGeneration: 0 };
            }

            // Link children to parents and handle spouses
            const root = memberMap.get(rootNode.id);

            members.forEach(member => {
                const node = memberMap.get(member.id);

                // Link to father/mother
                if (member.fatherId && memberMap.has(member.fatherId)) {
                    memberMap.get(member.fatherId).children.push(node);
                } else if (member.motherId && memberMap.has(member.motherId)) {
                    memberMap.get(member.motherId).children.push(node);
                }

                // Link to spouse
                if (member.spouseId && memberMap.has(member.spouseId)) {
                    const spouse = memberMap.get(member.spouseId);
                    // Avoid duplicate spouses and circularity by creating a shallow copy for the spouse link
                    if (!node.spouses.find((s: any) => s.id === spouse.id)) {
                        // We use a shallow copy of the spouse to avoid circularity
                        const { children: _c, spouses: _s, ...spouseData } = spouse;
                        node.spouses.push(spouseData);
                    }
                }
            });

            return {
                root,
                totalMembers: members.length,
                maxGeneration: maxGen,
            };
        } catch (error) {
            console.error('ERROR in getTree:', error);
            throw error;
        }
    }
}
