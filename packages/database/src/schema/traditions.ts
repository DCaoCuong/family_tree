/**
 * Drizzle Schema - Traditions
 */

import { pgTable, text, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { traditionCategoryEnum } from './enums';
import { tenants } from './tenant';
import { media } from './media';

// ============================================
// TRADITION
// ============================================

export const traditions = pgTable(
    'traditions',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),

        title: text('title').notNull(),
        description: text('description'),
        category: traditionCategoryEnum('category').notNull(),

        // Recurring (lunar calendar)
        recurringDate: text('recurring_date'), // "1-15" = ngày 15 tháng 1 âm lịch

        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [index('traditions_tenant_idx').on(table.tenantId)]
);

export const traditionsRelations = relations(traditions, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [traditions.tenantId],
        references: [tenants.id],
    }),
    media: many(media),
}));
