/**
 * WatermelonDB Model — Media
 * Mirrors the backend `media` table (polymorphic attachments).
 */

import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, text } from '@nozbe/watermelondb/decorators';

export class Media extends Model {
    static table = 'media';

    @text('remote_id') remoteId!: string;
    @text('tenant_id') tenantId!: string;
    @text('filename') filename!: string;
    @text('url') url!: string;
    @text('mime_type') mimeType!: string;
    @field('size') size!: number;
    @field('width') width?: number;
    @field('height') height?: number;
    @text('caption') caption?: string;

    // Polymorphic foreign keys
    @text('member_id') memberId?: string;
    @text('event_id') eventId?: string;
    @text('tradition_id') traditionId?: string;
    @text('album_id') albumId?: string;
    @text('post_id') postId?: string;

    @readonly @date('synced_at') syncedAt!: Date;
}
