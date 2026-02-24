/**
 * Drizzle Schema - Timeline Events
 */

import { pgTable, text, integer, timestamp, index, real } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { eventTypeEnum } from './enums';
import { tenants } from './tenant';
import { familyMembers } from './family';
import { media } from './media';

// ============================================
// TIMELINE EVENT
// ============================================

export const timelineEvents = pgTable(
    'timeline_events',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),
        memberId: text('member_id').references(() => familyMembers.id),

        title: text('title').notNull(),
        description: text('description'),
        eventType: eventTypeEnum('event_type').notNull(),

        // Date (supports lunar)
        eventDate: timestamp('event_date').notNull(),
        eventDateLunar: text('event_date_lunar'),

        location: text('location'),
        latitude: real('latitude'),
        longitude: real('longitude'),
        importance: integer('importance').default(1).notNull(), // 1-5

        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [
        index('timeline_events_tenant_idx').on(table.tenantId),
        index('timeline_events_date_idx').on(table.eventDate),
    ]
);

export const timelineEventsRelations = relations(timelineEvents, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [timelineEvents.tenantId],
        references: [tenants.id],
    }),
    member: one(familyMembers, {
        fields: [timelineEvents.memberId],
        references: [familyMembers.id],
    }),
    media: many(media),
}));
