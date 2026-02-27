/**
 * Traditions Service
 * Business logic for traditions CRUD and recurring events
 */

import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { eq, and, sql, like, asc } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { traditions } from '@repo/database/schema';
import { CreateTraditionDto, UpdateTraditionDto } from './dto';

@Injectable()
export class TraditionsService {
    constructor(
        @Inject(DatabaseService)
        private readonly db: DatabaseService
    ) { }

    /**
     * Create a new tradition
     */
    async create(tenantId: string, dto: CreateTraditionDto) {
        const [tradition] = await this.db.db
            .insert(traditions)
            .values({
                tenantId,
                title: dto.title,
                description: dto.description,
                category: dto.category,
                recurringDate: dto.recurringDate,
            })
            .returning();

        return tradition;
    }

    /**
     * Find all traditions for a tenant
     */
    async findAll(tenantId: string, category?: string, search?: string) {
        const conditions: any[] = [eq(traditions.tenantId, tenantId)];

        if (category) {
            conditions.push(eq(traditions.category, category as any));
        }

        if (search) {
            conditions.push(like(traditions.title, `%${search}%`));
        }

        const result = await this.db.db
            .select()
            .from(traditions)
            .where(and(...conditions))
            .orderBy(asc(traditions.title));

        return result;
    }

    /**
     * Find one tradition by ID
     */
    async findOne(tenantId: string, id: string) {
        const [tradition] = await this.db.db
            .select()
            .from(traditions)
            .where(and(
                eq(traditions.id, id),
                eq(traditions.tenantId, tenantId)
            ))
            .limit(1);

        if (!tradition) {
            throw new NotFoundException('Tradition not found');
        }

        return tradition;
    }

    /**
     * Update a tradition
     */
    async update(tenantId: string, id: string, dto: UpdateTraditionDto) {
        await this.findOne(tenantId, id);

        const [updated] = await this.db.db
            .update(traditions)
            .set({
                ...dto,
                updatedAt: new Date(),
            })
            .where(and(
                eq(traditions.id, id),
                eq(traditions.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete a tradition
     */
    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);

        await this.db.db
            .delete(traditions)
            .where(and(
                eq(traditions.id, id),
                eq(traditions.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    /**
     * Get traditions grouped by category
     */
    async getGroupedByCategory(tenantId: string) {
        const allTraditions = await this.db.db
            .select()
            .from(traditions)
            .where(eq(traditions.tenantId, tenantId))
            .orderBy(asc(traditions.title));

        // Group by category
        const grouped = allTraditions.reduce((acc, tradition) => {
            const cat = tradition.category;
            if (!acc[cat]) {
                acc[cat] = [];
            }
            acc[cat].push(tradition);
            return acc;
        }, {} as Record<string, typeof allTraditions>);

        return grouped;
    }

    /**
     * Get traditions with recurring dates (for calendar)
     */
    async getRecurring(tenantId: string) {
        const result = await this.db.db
            .select()
            .from(traditions)
            .where(and(
                eq(traditions.tenantId, tenantId),
                sql`${traditions.recurringDate} IS NOT NULL`
            ))
            .orderBy(asc(traditions.recurringDate));

        return result;
    }

    /**
     * Get traditions for a specific lunar month
     * @param month - Lunar month (1-12)
     */
    async getByLunarMonth(tenantId: string, month: number) {
        const monthPrefix = `${month}-`;

        const result = await this.db.db
            .select()
            .from(traditions)
            .where(and(
                eq(traditions.tenantId, tenantId),
                like(traditions.recurringDate, `${monthPrefix}%`)
            ))
            .orderBy(asc(traditions.recurringDate));

        return result;
    }
}
