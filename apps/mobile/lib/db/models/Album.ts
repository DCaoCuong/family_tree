/**
 * WatermelonDB Model — Album
 * Mirrors the backend `albums` table.
 */

import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, text } from '@nozbe/watermelondb/decorators';

export class Album extends Model {
    static table = 'albums';

    @text('remote_id') remoteId!: string;
    @text('tenant_id') tenantId!: string;
    @text('title') title!: string;
    @text('description') description?: string;
    @text('cover_image') coverImage?: string;
    @text('visibility') visibility!: string;

    @readonly @date('synced_at') syncedAt!: Date;
    @readonly @date('updated_at') updatedAt!: Date;
}
