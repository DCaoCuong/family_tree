/**
 * Drizzle Schema - Posts & Comments
 */

import { pgTable, text, boolean, timestamp, index, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { visibilityEnum } from './enums';
import { tenants } from './tenant';
import { users } from './tenant';
import { media } from './media';

// ============================================
// POST
// ============================================

export const posts = pgTable(
    'posts',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),
        authorId: text('author_id')
            .notNull()
            .references(() => users.id),

        title: text('title').notNull(),
        content: text('content').notNull(),
        excerpt: text('excerpt'),
        slug: text('slug').notNull(),
        visibility: visibilityEnum('visibility').default('FAMILY').notNull(),
        published: boolean('published').default(false).notNull(),

        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
        publishedAt: timestamp('published_at'),
    },
    (table) => [
        unique('posts_tenant_slug_unique').on(table.tenantId, table.slug),
        index('posts_tenant_idx').on(table.tenantId),
        index('posts_author_idx').on(table.authorId),
    ]
);

export const postsRelations = relations(posts, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [posts.tenantId],
        references: [tenants.id],
    }),
    author: one(users, {
        fields: [posts.authorId],
        references: [users.id],
    }),
    comments: many(comments),
    media: many(media),
}));

// ============================================
// COMMENT
// ============================================

export const comments = pgTable(
    'comments',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        postId: text('post_id')
            .notNull()
            .references(() => posts.id, { onDelete: 'cascade' }),
        authorId: text('author_id')
            .notNull()
            .references(() => users.id),
        content: text('content').notNull(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [index('comments_post_idx').on(table.postId)]
);

export const commentsRelations = relations(comments, ({ one }) => ({
    post: one(posts, {
        fields: [comments.postId],
        references: [posts.id],
    }),
    author: one(users, {
        fields: [comments.authorId],
        references: [users.id],
    }),
}));
