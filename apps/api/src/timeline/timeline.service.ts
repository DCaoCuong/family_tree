/**
 * Timeline Service
 * Business logic for timeline events CRUD and filtering
 */

import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { eq, and, sql, gte, lte, like, desc, asc } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { timelineEvents, familyMembers } from '@repo/database/schema';
import { CreateTimelineEventDto, UpdateTimelineEventDto, QueryTimelineEventDto } from './dto';

@Injectable()
export class TimelineService {
    constructor(
        @Inject(DatabaseService)
        private readonly db: DatabaseService
    ) { }

    /**
     * Create a new timeline event
     */
    async create(tenantId: string, dto: CreateTimelineEventDto) {
        // Validate member if provided
        if (dto.memberId) {
            const memberExists = await this.db.db
                .select({ id: familyMembers.id })
                .from(familyMembers)
                .where(and(
                    eq(familyMembers.id, dto.memberId),
                    eq(familyMembers.tenantId, tenantId)
                ))
                .limit(1);

            if (!memberExists[0]) {
                throw new NotFoundException('Family member not found');
            }
        }

        const [event] = await this.db.db
            .insert(timelineEvents)
            .values({
                tenantId,
                title: dto.title,
                description: dto.description,
                eventType: dto.eventType,
                eventDate: new Date(dto.eventDate),
                eventDateLunar: dto.eventDateLunar,
                location: dto.location,
                importance: dto.importance ?? 1,
                memberId: dto.memberId,
            })
            .returning();

        return event;
    }

    /**
     * Find all timeline events with filtering
     */
    async findAll(tenantId: string, query: QueryTimelineEventDto) {
        const { memberId, eventType, startDate, endDate, search, minImportance, page = 1, limit = 20 } = query;
        const offset = (page - 1) * limit;

        // Build conditions
        const conditions: any[] = [eq(timelineEvents.tenantId, tenantId)];

        if (memberId) {
            conditions.push(eq(timelineEvents.memberId, memberId));
        }

        if (eventType) {
            conditions.push(eq(timelineEvents.eventType, eventType));
        }

        if (startDate) {
            conditions.push(gte(timelineEvents.eventDate, new Date(startDate)));
        }

        if (endDate) {
            conditions.push(lte(timelineEvents.eventDate, new Date(endDate)));
        }

        if (search) {
            conditions.push(like(timelineEvents.title, `%${search}%`));
        }

        if (minImportance) {
            conditions.push(gte(timelineEvents.importance, minImportance));
        }

        const whereClause = and(...conditions);

        const [events, countResult] = await Promise.all([
            this.db.db
                .select()
                .from(timelineEvents)
                .where(whereClause)
                .orderBy(desc(timelineEvents.eventDate))
                .limit(limit)
                .offset(offset),
            this.db.db
                .select({ count: sql<number>`count(*)` })
                .from(timelineEvents)
                .where(whereClause),
        ]);

        const total = Number(countResult[0]?.count ?? 0);

        return {
            data: events,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Find one timeline event by ID
     */
    async findOne(tenantId: string, id: string) {
        const [event] = await this.db.db
            .select()
            .from(timelineEvents)
            .where(and(
                eq(timelineEvents.id, id),
                eq(timelineEvents.tenantId, tenantId)
            ))
            .limit(1);

        if (!event) {
            throw new NotFoundException('Timeline event not found');
        }

        return event;
    }

    /**
     * Update a timeline event
     */
    async update(tenantId: string, id: string, dto: UpdateTimelineEventDto) {
        await this.findOne(tenantId, id);

        const updateData: any = {
            ...dto,
            updatedAt: new Date(),
        };

        if (dto.eventDate) {
            updateData.eventDate = new Date(dto.eventDate);
        }

        const [updated] = await this.db.db
            .update(timelineEvents)
            .set(updateData)
            .where(and(
                eq(timelineEvents.id, id),
                eq(timelineEvents.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete a timeline event
     */
    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);

        await this.db.db
            .delete(timelineEvents)
            .where(and(
                eq(timelineEvents.id, id),
                eq(timelineEvents.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    /**
     * Get events for a specific year
     */
    async getByYear(tenantId: string, year: number) {
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year, 11, 31, 23, 59, 59);

        const events = await this.db.db
            .select()
            .from(timelineEvents)
            .where(and(
                eq(timelineEvents.tenantId, tenantId),
                gte(timelineEvents.eventDate, startOfYear),
                lte(timelineEvents.eventDate, endOfYear)
            ))
            .orderBy(asc(timelineEvents.eventDate));

        return events;
    }

    /**
     * Get upcoming events (for notifications/reminders)
     */
    async getUpcoming(tenantId: string, days = 30) {
        const now = new Date();
        const futureDate = new Date();
        futureDate.setDate(now.getDate() + days);

        const events = await this.db.db
            .select()
            .from(timelineEvents)
            .where(and(
                eq(timelineEvents.tenantId, tenantId),
                gte(timelineEvents.eventDate, now),
                lte(timelineEvents.eventDate, futureDate)
            ))
            .orderBy(asc(timelineEvents.eventDate));

        return events;
    }

    /**
     * Get events grouped by type
     */
    async getGroupedByType(tenantId: string) {
        const events = await this.db.db
            .select()
            .from(timelineEvents)
            .where(eq(timelineEvents.tenantId, tenantId))
            .orderBy(desc(timelineEvents.eventDate));

        // Group by eventType
        const grouped = events.reduce((acc, event) => {
            const type = event.eventType;
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(event);
            return acc;
        }, {} as Record<string, typeof events>);

        return grouped;
    }

    /**
     * Get events for a family member
     */
    async getByMember(tenantId: string, memberId: string) {
        const events = await this.db.db
            .select()
            .from(timelineEvents)
            .where(and(
                eq(timelineEvents.tenantId, tenantId),
                eq(timelineEvents.memberId, memberId)
            ))
            .orderBy(desc(timelineEvents.eventDate));

        return events;
    }
}
