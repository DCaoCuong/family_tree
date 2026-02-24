/**
 * Drizzle Schema - Family Tree
 * Branch and FamilyMember tables
 */

import { pgTable, text, integer, timestamp, index, real } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { genderEnum } from './enums';
import { tenants } from './tenant';
import { branchPermissions } from './tenant';
import { timelineEvents } from './timeline';
import { media } from './media';

// ============================================
// BRANCH
// ============================================

export const branches = pgTable(
    'branches',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),
        name: text('name').notNull(), // "Chi 1", "Chi 2"
        description: text('description'),
        order: integer('order').default(0).notNull(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [index('branches_tenant_idx').on(table.tenantId)]
);

export const branchesRelations = relations(branches, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [branches.tenantId],
        references: [tenants.id],
    }),
    members: many(familyMembers),
    permissions: many(branchPermissions),
}));

// ============================================
// FAMILY MEMBER
// ============================================

export const familyMembers = pgTable(
    'family_members',
    {
        id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
        tenantId: text('tenant_id')
            .notNull()
            .references(() => tenants.id, { onDelete: 'cascade' }),
        branchId: text('branch_id').references(() => branches.id),

        // Basic info
        fullName: text('full_name').notNull(),
        birthName: text('birth_name'), // Tên húy
        alias: text('alias'), // Tên tự
        posthumousName: text('posthumous_name'), // Thụy hiệu
        gender: genderEnum('gender').notNull(),
        generation: integer('generation').notNull(), // Đời thứ mấy

        // Dates (supports lunar calendar)
        birthDate: timestamp('birth_date'),
        birthDateLunar: text('birth_date_lunar'), // "1990-01-15" lunar format
        deathDate: timestamp('death_date'),
        deathDateLunar: text('death_date_lunar'),

        // Details
        birthPlace: text('birth_place'),
        birthLatitude: real('birth_latitude'),
        birthLongitude: real('birth_longitude'),
        currentPlace: text('current_place'),
        currentLatitude: real('current_latitude'),
        currentLongitude: real('current_longitude'),
        occupation: text('occupation'),
        biography: text('biography'),
        avatar: text('avatar'),

        // Tree structure (materialized path for performance)
        path: text('path').default('/').notNull(), // "/root/child1/grandchild/"

        // Relations (self-referencing)
        fatherId: text('father_id'),
        motherId: text('mother_id'),
        spouseId: text('spouse_id'),

        createdAt: timestamp('created_at').defaultNow().notNull(),
        updatedAt: timestamp('updated_at').defaultNow().notNull(),
    },
    (table) => [
        index('family_members_tenant_idx').on(table.tenantId),
        index('family_members_branch_idx').on(table.branchId),
        index('family_members_path_idx').on(table.path),
        index('family_members_name_idx').on(table.fullName),
    ]
);

export const familyMembersRelations = relations(familyMembers, ({ one, many }) => ({
    tenant: one(tenants, {
        fields: [familyMembers.tenantId],
        references: [tenants.id],
    }),
    branch: one(branches, {
        fields: [familyMembers.branchId],
        references: [branches.id],
    }),
    father: one(familyMembers, {
        fields: [familyMembers.fatherId],
        references: [familyMembers.id],
        relationName: 'father',
    }),
    mother: one(familyMembers, {
        fields: [familyMembers.motherId],
        references: [familyMembers.id],
        relationName: 'mother',
    }),
    spouse: one(familyMembers, {
        fields: [familyMembers.spouseId],
        references: [familyMembers.id],
        relationName: 'spouse',
    }),
    childrenAsFather: many(familyMembers, { relationName: 'father' }),
    childrenAsMother: many(familyMembers, { relationName: 'mother' }),
    events: many(timelineEvents),
    media: many(media),
}));
