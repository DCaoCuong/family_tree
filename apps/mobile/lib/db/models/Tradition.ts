/**
 * WatermelonDB Model — Tradition
 * Mirrors the backend `traditions` table.
 */

import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, text } from '@nozbe/watermelondb/decorators';

export class Tradition extends Model {
    static table = 'traditions';

    @text('remote_id') remoteId!: string;
    @text('tenant_id') tenantId!: string;
    @text('title') title!: string;
    @text('description') description?: string;
    @text('category') category!: string;
    @text('recurring_date') recurringDate?: string;

    @readonly @date('synced_at') syncedAt!: Date;
    @readonly @date('updated_at') updatedAt!: Date;
}
