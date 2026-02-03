/**
 * Drizzle Schema - Tenant & Auth
 * Multi-tenant SaaS with branch-based permissions
 */

import { pgTable, text, boolean, timestamp, index, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { planEnum, roleEnum } from './enums';
import { branches } from './family';
import { familyMembers } from './family';
import { timelineEvents } from './timeline';
import { traditions } from './traditions';
import { albums, media } from './media';
import { posts } from './posts';

// ============================================
// TENANT
// ============================================

export const tenants = pgTable(
    'tenants',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        name: text('name').notNull(), // "Họ Nguyễn Văn"
        slug: text('slug').notNull().unique(), // "ho-nguyen-van" for subdomain
        domain: text('domain').unique(), // Custom domain for B2B
        plan: planEnum('plan').default('FREE').notNull(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [index('tenants_slug_idx').on(table.slug)]
);

export const tenantsRelations = relations(tenants, ({ many }) => ({
    users: many(tenantUsers),
    members: many(familyMembers),
    branches: many(branches),
    events: many(timelineEvents),
    traditions: many(traditions),
    albums: many(albums),
    posts: many(posts),
    media: many(media),
}));

// ============================================
// USER
// ============================================

export const users = pgTable(
    'users',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        email: text('email').notNull().unique(),
        passwordHash: text('password_hash').notNull(),
        name: text('name').notNull(),
        avatar: text('avatar'),
        emailVerified: boolean('email_verified').default(false).notNull(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [index('users_email_idx').on(table.email)]
);

export const usersRelations = relations(users, ({ many }) => ({
    tenants: many(tenantUsers),
    posts: many(posts),
    comments: many(comments),
}));

// ============================================
// TENANT USER (Junction Table)
// ============================================

export const tenantUsers = pgTable(
    'tenant_users',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),
        userId: text('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        role: roleEnum('role').default('MEMBER').notNull(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
    },
    (table) => [
        unique('tenant_users_unique').on(table.tenantId, table.userId),
        index('tenant_users_tenant_idx').on(table.tenantId),
        index('tenant_users_user_idx').on(table.userId),
    ]
);

export const tenantUsersRelations = relations(tenantUsers, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [tenantUsers.tenantId],
        references: [tenants.id],
    }),
    user: one(users, {
        fields: [tenantUsers.userId],
        references: [users.id],
    }),
    branchPermissions: many(branchPermissions),
}));

// ============================================
// BRANCH PERMISSION
// ============================================

export const branchPermissions = pgTable(
    'branch_permissions',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantUserId: text('tenant_user_id')
            .notNull()
            .references(() => tenantUsers.id, { onDelete: 'cascade' }),
        branchId: text('branch_id')
            .notNull()
            .references(() => branches.id, { onDelete: 'cascade' }),
        canEdit: boolean('can_edit').default(false).notNull(),
        canDelete: boolean('can_delete').default(false).notNull(),
        canInvite: boolean('can_invite').default(false).notNull(),
    },
    (table) => [unique('branch_permissions_unique').on(table.tenantUserId, table.branchId)]
);

export const branchPermissionsRelations = relations(branchPermissions, ({ one }) => ({
    tenantUser: one(tenantUsers, {
        fields: [branchPermissions.tenantUserId],
        references: [tenantUsers.id],
    }),
    branch: one(branches, {
        fields: [branchPermissions.branchId],
        references: [branches.id],
    }),
}));

// Forward declaration for comments (defined in posts.ts)
import { comments } from './posts';
