/**
 * WatermelonDB Model — TimelineEvent
 * Mirrors the backend `timeline_events` table.
 */

import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, text } from '@nozbe/watermelondb/decorators';

export class TimelineEvent extends Model {
    static table = 'timeline_events';

    @text('remote_id') remoteId!: string;
    @text('tenant_id') tenantId!: string;
    @text('member_id') memberId?: string;
    @text('title') title!: string;
    @text('description') description?: string;
    @text('event_type') eventType!: string;
    @field('event_date') eventDate!: number;
    @text('event_date_lunar') eventDateLunar?: string;
    @text('location') location?: string;
    @field('importance') importance!: number;

    @readonly @date('synced_at') syncedAt!: Date;
    @readonly @date('updated_at') updatedAt!: Date;
}
