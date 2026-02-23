/**
 * WatermelonDB Schema Definition
 * Mirrors all backend entities for offline-first storage.
 */

import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const dbSchema = appSchema({
    version: 1,
    tables: [
        // ============================================
        // FAMILY MEMBERS
        // ============================================
        tableSchema({
            name: 'family_members',
            columns: [
                { name: 'remote_id', type: 'string', isIndexed: true },
                { name: 'tenant_id', type: 'string', isIndexed: true },
                { name: 'branch_id', type: 'string', isOptional: true },
                { name: 'full_name', type: 'string' },
                { name: 'birth_name', type: 'string', isOptional: true },
                { name: 'alias', type: 'string', isOptional: true },
                { name: 'gender', type: 'string' }, // 'MALE' | 'FEMALE' | 'OTHER'
                { name: 'generation', type: 'number' },
                { name: 'birth_date', type: 'number', isOptional: true },
                { name: 'birth_date_lunar', type: 'string', isOptional: true },
                { name: 'death_date', type: 'number', isOptional: true },
                { name: 'death_date_lunar', type: 'string', isOptional: true },
                { name: 'birth_place', type: 'string', isOptional: true },
                { name: 'current_place', type: 'string', isOptional: true },
                { name: 'occupation', type: 'string', isOptional: true },
                { name: 'biography', type: 'string', isOptional: true },
                { name: 'avatar', type: 'string', isOptional: true },
                { name: 'path', type: 'string' }, // materialized path
                { name: 'father_id', type: 'string', isOptional: true },
                { name: 'mother_id', type: 'string', isOptional: true },
                { name: 'spouse_id', type: 'string', isOptional: true },
                { name: 'synced_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),

        // ============================================
        // TIMELINE EVENTS
        // ============================================
        tableSchema({
            name: 'timeline_events',
            columns: [
                { name: 'remote_id', type: 'string', isIndexed: true },
                { name: 'tenant_id', type: 'string', isIndexed: true },
                { name: 'member_id', type: 'string', isOptional: true },
                { name: 'title', type: 'string' },
                { name: 'description', type: 'string', isOptional: true },
                { name: 'event_type', type: 'string' }, // EventType enum
                { name: 'event_date', type: 'number' },
                { name: 'event_date_lunar', type: 'string', isOptional: true },
                { name: 'location', type: 'string', isOptional: true },
                { name: 'importance', type: 'number' }, // 1-5
                { name: 'synced_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),

        // ============================================
        // TRADITIONS
        // ============================================
        tableSchema({
            name: 'traditions',
            columns: [
                { name: 'remote_id', type: 'string', isIndexed: true },
                { name: 'tenant_id', type: 'string', isIndexed: true },
                { name: 'title', type: 'string' },
                { name: 'description', type: 'string', isOptional: true },
                { name: 'category', type: 'string' }, // TraditionCategory enum
                { name: 'recurring_date', type: 'string', isOptional: true },
                { name: 'synced_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),

        // ============================================
        // ALBUMS
        // ============================================
        tableSchema({
            name: 'albums',
            columns: [
                { name: 'remote_id', type: 'string', isIndexed: true },
                { name: 'tenant_id', type: 'string', isIndexed: true },
                { name: 'title', type: 'string' },
                { name: 'description', type: 'string', isOptional: true },
                { name: 'cover_image', type: 'string', isOptional: true },
                { name: 'visibility', type: 'string' }, // Visibility enum
                { name: 'synced_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),

        // ============================================
        // MEDIA (Polymorphic)
        // ============================================
        tableSchema({
            name: 'media',
            columns: [
                { name: 'remote_id', type: 'string', isIndexed: true },
                { name: 'tenant_id', type: 'string', isIndexed: true },
                { name: 'filename', type: 'string' },
                { name: 'url', type: 'string' },
                { name: 'mime_type', type: 'string' },
                { name: 'size', type: 'number' },
                { name: 'width', type: 'number', isOptional: true },
                { name: 'height', type: 'number', isOptional: true },
                { name: 'caption', type: 'string', isOptional: true },
                // Polymorphic FK columns
                { name: 'member_id', type: 'string', isOptional: true },
                { name: 'event_id', type: 'string', isOptional: true },
                { name: 'tradition_id', type: 'string', isOptional: true },
                { name: 'album_id', type: 'string', isOptional: true, isIndexed: true },
                { name: 'post_id', type: 'string', isOptional: true },
                { name: 'synced_at', type: 'number' },
            ],
        }),

        // ============================================
        // POSTS
        // ============================================
        tableSchema({
            name: 'posts',
            columns: [
                { name: 'remote_id', type: 'string', isIndexed: true },
                { name: 'tenant_id', type: 'string', isIndexed: true },
                { name: 'author_id', type: 'string' },
                { name: 'title', type: 'string' },
                { name: 'content', type: 'string' },
                { name: 'excerpt', type: 'string', isOptional: true },
                { name: 'slug', type: 'string' },
                { name: 'visibility', type: 'string' }, // Visibility enum
                { name: 'published', type: 'boolean' },
                { name: 'published_at', type: 'number', isOptional: true },
                { name: 'synced_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),
    ],
});
