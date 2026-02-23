/**
 * Sync Engine — Bidirectional synchronization between WatermelonDB and backend API.
 *
 * Pull: fetches all records from server → upserts into local DB.
 * Push: queries locally modified records → sends to backend API.
 *
 * Uses existing API clients for each resource.
 */

import { Q } from '@nozbe/watermelondb';
import type { Model } from '@nozbe/watermelondb';
import { database } from '@/lib/db';
import type { FamilyMember } from '@/lib/db/models/FamilyMember';
import type { TimelineEvent } from '@/lib/db/models/TimelineEvent';
import { familyMemberApi } from '@/lib/api/family-member';
import { timelineApi } from '@/lib/api/timeline';
import { traditionsApi } from '@/lib/api/traditions';
import { albumsApi } from '@/lib/api/albums';
import { postsApi } from '@/lib/api/posts';
import * as SecureStore from 'expo-secure-store';

// ============================================
// Types
// ============================================

export interface SyncResult {
    pulled: number;
    pushed: number;
    errors: SyncError[];
}

export interface SyncError {
    table: string;
    remoteId: string;
    operation: 'pull' | 'push';
    message: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = any;

// ============================================
// Sync Engine
// ============================================

export class SyncEngine {
    private isSyncing = false;
    private errors: SyncError[] = [];

    /**
     * Check if a sync is currently in progress.
     */
    get syncing(): boolean {
        return this.isSyncing;
    }

    // ------------------------------------------
    // Pull: Server → Local DB
    // ------------------------------------------

    private async pullTable<T extends { id: string }>(
        tableName: string,
        fetchFn: () => Promise<{ data: T[] }>,
        mapFn: (remote: T, local: AnyRecord) => void,
    ): Promise<number> {
        let count = 0;
        try {
            const response = await fetchFn();
            const remoteRecords = response.data ?? [];

            await database.write(async () => {
                const collection = database.get(tableName);

                for (const remote of remoteRecords) {
                    try {
                        const existing = await collection
                            .query(Q.where('remote_id', remote.id))
                            .fetch();

                        if (existing.length > 0) {
                            await existing[0].update((rec: Model) => {
                                const r = rec as AnyRecord;
                                mapFn(remote, r);
                                r.synced_at = Date.now();
                            });
                        } else {
                            await collection.create((rec: Model) => {
                                const r = rec as AnyRecord;
                                r.remote_id = remote.id;
                                mapFn(remote, r);
                                r.synced_at = Date.now();
                            });
                        }
                        count++;
                    } catch (err) {
                        this.errors.push({
                            table: tableName,
                            remoteId: remote.id,
                            operation: 'pull',
                            message: err instanceof Error ? err.message : String(err),
                        });
                    }
                }
            });
        } catch (err) {
            this.errors.push({
                table: tableName,
                remoteId: '*',
                operation: 'pull',
                message: err instanceof Error ? err.message : String(err),
            });
        }
        return count;
    }

    async pullChanges(): Promise<number> {
        let total = 0;

        // Pull family members
        total += await this.pullTable(
            'family_members',
            () => familyMemberApi.getAll({ limit: 9999 }),
            (remote: AnyRecord, local: AnyRecord) => {
                local.tenant_id = remote.tenantId ?? '';
                local.branch_id = remote.branchId ?? null;
                local.full_name = remote.fullName ?? '';
                local.birth_name = remote.birthName ?? null;
                local.alias = remote.alias ?? null;
                local.gender = remote.gender ?? 'OTHER';
                local.generation = remote.generation ?? 0;
                local.birth_date = remote.birthDate ? new Date(remote.birthDate).getTime() : null;
                local.birth_date_lunar = remote.birthDateLunar ?? null;
                local.death_date = remote.deathDate ? new Date(remote.deathDate).getTime() : null;
                local.death_date_lunar = remote.deathDateLunar ?? null;
                local.birth_place = remote.birthPlace ?? null;
                local.current_place = remote.currentPlace ?? null;
                local.occupation = remote.occupation ?? null;
                local.biography = remote.biography ?? null;
                local.avatar = remote.avatar ?? null;
                local.path = remote.path ?? '/';
                local.father_id = remote.fatherId ?? null;
                local.mother_id = remote.motherId ?? null;
                local.spouse_id = remote.spouseId ?? null;
            },
        );

        // Pull timeline events
        total += await this.pullTable(
            'timeline_events',
            () => timelineApi.getAll({ limit: 9999 }),
            (remote: AnyRecord, local: AnyRecord) => {
                local.tenant_id = remote.tenantId ?? '';
                local.member_id = remote.memberId ?? null;
                local.title = remote.title ?? '';
                local.description = remote.description ?? null;
                local.event_type = remote.eventType ?? 'OTHER';
                local.event_date = remote.eventDate ? new Date(remote.eventDate).getTime() : 0;
                local.event_date_lunar = remote.eventDateLunar ?? null;
                local.location = remote.location ?? null;
                local.importance = remote.importance ?? 1;
            },
        );

        // Pull traditions
        total += await this.pullTable(
            'traditions',
            () => traditionsApi.getAll({ limit: 9999 }),
            (remote: AnyRecord, local: AnyRecord) => {
                local.tenant_id = remote.tenantId ?? '';
                local.title = remote.title ?? '';
                local.description = remote.description ?? null;
                local.category = remote.category ?? 'OTHER';
                local.recurring_date = remote.recurringDate ?? null;
            },
        );

        // Pull albums
        total += await this.pullTable(
            'albums',
            () => albumsApi.getAll({ limit: 9999 }),
            (remote: AnyRecord, local: AnyRecord) => {
                local.tenant_id = remote.tenantId ?? '';
                local.title = remote.title ?? '';
                local.description = remote.description ?? null;
                local.cover_image = remote.coverImage ?? null;
                local.visibility = remote.visibility ?? 'FAMILY';
            },
        );

        // Pull posts
        total += await this.pullTable(
            'posts',
            () => postsApi.getAll({ limit: 9999 }),
            (remote: AnyRecord, local: AnyRecord) => {
                local.tenant_id = remote.tenantId ?? '';
                local.author_id = remote.authorId ?? '';
                local.title = remote.title ?? '';
                local.content = remote.content ?? '';
                local.excerpt = remote.excerpt ?? null;
                local.slug = remote.slug ?? '';
                local.visibility = remote.visibility ?? 'FAMILY';
                local.published = remote.published ?? false;
                local.published_at = remote.publishedAt
                    ? new Date(remote.publishedAt).getTime()
                    : null;
            },
        );

        return total;
    }

    // ------------------------------------------
    // Push: Local DB → Server
    // ------------------------------------------

    async pushChanges(): Promise<number> {
        let total = 0;
        const threshold = Date.now() - 60_000; // push records modified in the last minute

        // Push family members
        try {
            const collection = database.get<FamilyMember>('family_members');
            const unsyncedRecords = await collection
                .query(Q.where('synced_at', Q.lt(threshold)))
                .fetch();

            for (const record of unsyncedRecords) {
                try {
                    if (record.remoteId) {
                        await familyMemberApi.update(record.remoteId, {
                            fullName: record.fullName,
                            gender: record.gender as 'MALE' | 'FEMALE' | 'OTHER',
                            generation: record.generation,
                            fatherId: record.fatherId,
                            motherId: record.motherId,
                        });
                    }
                    await database.write(async () => {
                        await record.update((r: Model) => {
                            (r as AnyRecord).synced_at = Date.now();
                        });
                    });
                    total++;
                } catch (err) {
                    this.errors.push({
                        table: 'family_members',
                        remoteId: record.remoteId ?? record.id,
                        operation: 'push',
                        message: err instanceof Error ? err.message : String(err),
                    });
                }
            }
        } catch (err) {
            this.errors.push({
                table: 'family_members',
                remoteId: '*',
                operation: 'push',
                message: err instanceof Error ? err.message : String(err),
            });
        }

        // Push timeline events
        try {
            const collection = database.get<TimelineEvent>('timeline_events');
            const unsyncedRecords = await collection
                .query(Q.where('synced_at', Q.lt(threshold)))
                .fetch();

            for (const record of unsyncedRecords) {
                try {
                    if (record.remoteId) {
                        await timelineApi.update(record.remoteId, {
                            title: record.title,
                            description: record.description,
                            eventDate: new Date(record.eventDate).toISOString(),
                            location: record.location,
                            importance: record.importance,
                        });
                    }
                    await database.write(async () => {
                        await record.update((r: Model) => {
                            (r as AnyRecord).synced_at = Date.now();
                        });
                    });
                    total++;
                } catch (err) {
                    this.errors.push({
                        table: 'timeline_events',
                        remoteId: record.remoteId ?? record.id,
                        operation: 'push',
                        message: err instanceof Error ? err.message : String(err),
                    });
                }
            }
        } catch (err) {
            this.errors.push({
                table: 'timeline_events',
                remoteId: '*',
                operation: 'push',
                message: err instanceof Error ? err.message : String(err),
            });
        }

        return total;
    }

    // ------------------------------------------
    // Full Sync: Pull → Push
    // ------------------------------------------

    async sync(): Promise<SyncResult> {
        if (this.isSyncing) {
            return {
                pulled: 0,
                pushed: 0,
                errors: [{
                    table: '*',
                    remoteId: '*',
                    operation: 'pull',
                    message: 'Sync already in progress',
                }],
            };
        }

        this.isSyncing = true;
        this.errors = [];

        try {
            const pulled = await this.pullChanges();
            const pushed = await this.pushChanges();

            await SecureStore.setItemAsync('last_sync', Date.now().toString());

            return { pulled, pushed, errors: this.errors };
        } catch (err) {
            this.errors.push({
                table: '*',
                remoteId: '*',
                operation: 'pull',
                message: err instanceof Error ? err.message : String(err),
            });
            return { pulled: 0, pushed: 0, errors: this.errors };
        } finally {
            this.isSyncing = false;
        }
    }

    /**
     * Get the last sync timestamp.
     */
    async getLastSyncTimestamp(): Promise<number | null> {
        const value = await SecureStore.getItemAsync('last_sync');
        return value ? parseInt(value, 10) : null;
    }
}

export const syncEngine = new SyncEngine();
