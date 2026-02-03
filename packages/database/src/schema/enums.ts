/**
 * Drizzle Schema - Enums
 * All PostgreSQL enums for the Family Tree Platform
 */

import { pgEnum } from 'drizzle-orm/pg-core';

// Tenant Plan
export const planEnum = pgEnum('plan', ['FREE', 'PREMIUM', 'ENTERPRISE']);

// User Role in Tenant
export const roleEnum = pgEnum('role', ['OWNER', 'ADMIN', 'EDITOR', 'MEMBER', 'GUEST']);

// Gender
export const genderEnum = pgEnum('gender', ['MALE', 'FEMALE', 'OTHER']);

// Event Type
export const eventTypeEnum = pgEnum('event_type', [
    'BIRTH',
    'DEATH',
    'MARRIAGE',
    'ACHIEVEMENT',
    'MIGRATION',
    'HISTORICAL',
    'OTHER',
]);

// Tradition Category
export const traditionCategoryEnum = pgEnum('tradition_category', [
    'FESTIVAL',
    'CEREMONY',
    'CUISINE',
    'CRAFT',
    'RULE',
    'OTHER',
]);

// Visibility
export const visibilityEnum = pgEnum('visibility', ['PRIVATE', 'BRANCH', 'FAMILY', 'PUBLIC']);
