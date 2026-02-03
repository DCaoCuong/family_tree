/**
 * Drizzle Schema - Media & Albums
 */

import { pgTable, text, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { visibilityEnum } from './enums';
import { tenants } from './tenant';
import { familyMembers } from './family';
import { timelineEvents } from './timeline';
import { traditions } from './traditions';
import { posts } from './posts';

// ============================================
// ALBUM
// ============================================

export const albums = pgTable(
    'albums',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),

        title: text('title').notNull(),
        description: text('description'),
        coverImage: text('cover_image'),
        visibility: visibilityEnum('visibility').default('FAMILY').notNull(),

        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [index('albums_tenant_idx').on(table.tenantId)]
);

export const albumsRelations = relations(albums, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [albums.tenantId],
        references: [tenants.id],
    }),
    media: many(media),
}));

// ============================================
// MEDIA (Polymorphic)
// ============================================

export const media = pgTable(
    'media',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),

        filename: text('filename').notNull(),
        url: text('url').notNull(),
        mimeType: text('mime_type').notNull(),
        size: integer('size').notNull(),
        width: integer('width'),
        height: integer('height'),
        caption: text('caption'),

        // Relations (polymorphic)
        memberId: text('member_id').references(() => familyMembers.id),
        eventId: text('event_id').references(() => timelineEvents.id),
        traditionId: text('tradition_id').references(() => traditions.id),
        albumId: text('album_id').references(() => albums.id),
        postId: text('post_id').references(() => posts.id),

        createdAt: timestamp('created_at').defaultNow().notNull(),
    },
    (table) => [
        index('media_tenant_idx').on(table.tenantId),
        index('media_album_idx').on(table.albumId),
    ]
);

export const mediaRelations = relations(media, ({ one }) => ({
    tenant: one(tenants, {
        fields: [media.tenantId],
        references: [tenants.id],
    }),
    member: one(familyMembers, {
        fields: [media.memberId],
        references: [familyMembers.id],
    }),
    event: one(timelineEvents, {
        fields: [media.eventId],
        references: [timelineEvents.id],
    }),
    tradition: one(traditions, {
        fields: [media.traditionId],
        references: [traditions.id],
    }),
    album: one(albums, {
        fields: [media.albumId],
        references: [albums.id],
    }),
    post: one(posts, {
        fields: [media.postId],
        references: [posts.id],
    }),
}));
