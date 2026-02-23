/**
 * WatermelonDB Model — Post
 * Mirrors the backend `posts` table.
 */

import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, text } from '@nozbe/watermelondb/decorators';

export class Post extends Model {
    static table = 'posts';

    @text('remote_id') remoteId!: string;
    @text('tenant_id') tenantId!: string;
    @text('author_id') authorId!: string;
    @text('title') title!: string;
    @text('content') content!: string;
    @text('excerpt') excerpt?: string;
    @text('slug') slug!: string;
    @text('visibility') visibility!: string;
    @field('published') published!: boolean;
    @field('published_at') publishedAt?: number;

    @readonly @date('synced_at') syncedAt!: Date;
    @readonly @date('updated_at') updatedAt!: Date;
}
