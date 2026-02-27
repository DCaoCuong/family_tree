/**
 * Media Service
 * Business logic for media and albums CRUD
 */

import { Injectable, NotFoundException, ForbiddenException, Inject } from '@nestjs/common';
import { eq, and, sql, desc } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { media, albums } from '@repo/database/schema';
import { CreateMediaDto, UpdateMediaDto, CreateAlbumDto, UpdateAlbumDto } from './dto';

@Injectable()
export class MediaService {
    constructor(
        @Inject(DatabaseService)
        private readonly db: DatabaseService
    ) { }

    // ==================== MEDIA ====================

    /**
     * Create a new media item
     */
    async createMedia(tenantId: string, dto: CreateMediaDto) {
        const [item] = await this.db.db
            .insert(media)
            .values({
                tenantId,
                filename: dto.url.split('/').pop() || 'unknown',
                url: dto.url,
                mimeType: dto.mimeType || 'application/octet-stream',
                size: dto.fileSize || 0,
                caption: dto.caption,
                memberId: dto.attachableType === 'FAMILY_MEMBER' ? dto.attachableId : undefined,
                eventId: dto.attachableType === 'EVENT' ? dto.attachableId : undefined,
                traditionId: dto.attachableType === 'TRADITION' ? dto.attachableId : undefined,
                albumId: dto.albumId,
                postId: dto.attachableType === 'POST' ? dto.attachableId : undefined,
            })
            .returning();

        return item;
    }

    /**
     * Find all media for a tenant
     */
    async findAllMedia(tenantId: string, albumId?: string, memberId?: string, eventId?: string) {
        const conditions: any[] = [eq(media.tenantId, tenantId)];

        if (albumId) {
            conditions.push(eq(media.albumId, albumId));
        }

        if (memberId) {
            conditions.push(eq(media.memberId, memberId));
        }

        if (eventId) {
            conditions.push(eq(media.eventId, eventId));
        }

        const result = await this.db.db
            .select()
            .from(media)
            .where(and(...conditions))
            .orderBy(desc(media.createdAt));

        return result;
    }

    /**
     * Find one media by ID
     */
    async findOneMedia(tenantId: string, id: string) {
        const [item] = await this.db.db
            .select()
            .from(media)
            .where(and(
                eq(media.id, id),
                eq(media.tenantId, tenantId)
            ))
            .limit(1);

        if (!item) {
            throw new NotFoundException('Media not found');
        }

        return item;
    }

    /**
     * Update a media item
     */
    async updateMedia(tenantId: string, id: string, dto: UpdateMediaDto) {
        await this.findOneMedia(tenantId, id);

        const updateData: any = {};
        if (dto.url) updateData.url = dto.url;
        if (dto.mimeType) updateData.mimeType = dto.mimeType;
        if (dto.fileSize !== undefined) updateData.size = dto.fileSize;
        if (dto.caption !== undefined) updateData.caption = dto.caption;
        if (dto.albumId !== undefined) updateData.albumId = dto.albumId;

        const [updated] = await this.db.db
            .update(media)
            .set(updateData)
            .where(and(
                eq(media.id, id),
                eq(media.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete a media item
     */
    async removeMedia(tenantId: string, id: string) {
        await this.findOneMedia(tenantId, id);

        await this.db.db
            .delete(media)
            .where(and(
                eq(media.id, id),
                eq(media.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    /**
     * Get media by member
     */
    async getByMember(tenantId: string, memberId: string) {
        const result = await this.db.db
            .select()
            .from(media)
            .where(and(
                eq(media.tenantId, tenantId),
                eq(media.memberId, memberId)
            ))
            .orderBy(desc(media.createdAt));

        return result;
    }

    /**
     * Get media by event
     */
    async getByEvent(tenantId: string, eventId: string) {
        const result = await this.db.db
            .select()
            .from(media)
            .where(and(
                eq(media.tenantId, tenantId),
                eq(media.eventId, eventId)
            ))
            .orderBy(desc(media.createdAt));

        return result;
    }

    // ==================== ALBUMS ====================

    /**
     * Create a new album
     */
    async createAlbum(tenantId: string, dto: CreateAlbumDto) {
        const [album] = await this.db.db
            .insert(albums)
            .values({
                tenantId,
                title: dto.name,
                description: dto.description,
                coverImage: dto.coverUrl,
            })
            .returning();

        return album;
    }

    /**
     * Find all albums for a tenant
     */
    async findAllAlbums(tenantId: string) {
        const result = await this.db.db
            .select()
            .from(albums)
            .where(eq(albums.tenantId, tenantId))
            .orderBy(desc(albums.createdAt));

        return result;
    }

    /**
     * Find one album by ID
     */
    async findOneAlbum(tenantId: string, id: string) {
        const [album] = await this.db.db
            .select()
            .from(albums)
            .where(and(
                eq(albums.id, id),
                eq(albums.tenantId, tenantId)
            ))
            .limit(1);

        if (!album) {
            throw new NotFoundException('Album not found');
        }

        return album;
    }

    /**
     * Get album with media
     */
    async getAlbumWithMedia(tenantId: string, id: string) {
        const album = await this.findOneAlbum(tenantId, id);

        const mediaItems = await this.db.db
            .select()
            .from(media)
            .where(and(
                eq(media.tenantId, tenantId),
                eq(media.albumId, id)
            ))
            .orderBy(desc(media.createdAt));

        return {
            ...album,
            media: mediaItems,
            mediaCount: mediaItems.length,
        };
    }

    /**
     * Update an album
     */
    async updateAlbum(tenantId: string, id: string, dto: UpdateAlbumDto) {
        await this.findOneAlbum(tenantId, id);

        const updateData: any = { updatedAt: new Date() };
        if (dto.name) updateData.title = dto.name;
        if (dto.description !== undefined) updateData.description = dto.description;
        if (dto.coverUrl !== undefined) updateData.coverImage = dto.coverUrl;

        const [updated] = await this.db.db
            .update(albums)
            .set(updateData)
            .where(and(
                eq(albums.id, id),
                eq(albums.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete an album
     */
    async removeAlbum(tenantId: string, id: string) {
        await this.findOneAlbum(tenantId, id);

        // Check if album has media
        const mediaCount = await this.db.db
            .select({ count: sql<number>`count(*)` })
            .from(media)
            .where(eq(media.albumId, id));

        if (Number(mediaCount[0]?.count) > 0) {
            throw new ForbiddenException('Cannot delete album with existing media');
        }

        await this.db.db
            .delete(albums)
            .where(and(
                eq(albums.id, id),
                eq(albums.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    /**
     * Reorder media in an album
     * NOTE: To persist the order, add a 'sortOrder' column to the media table.
     * For now, this validates the media IDs belong to the album.
     */
    async reorderMedia(tenantId: string, albumId: string, mediaIds: string[]) {
        // Verify album exists and belongs to tenant
        await this.findOneAlbum(tenantId, albumId);

        // Verify all media items exist and belong to this album
        const existingMedia = await this.db.db
            .select({ id: media.id })
            .from(media)
            .where(and(
                eq(media.tenantId, tenantId),
                eq(media.albumId, albumId)
            ));

        const existingIds = new Set(existingMedia.map(m => m.id));
        const invalidIds = mediaIds.filter(id => !existingIds.has(id));

        if (invalidIds.length > 0) {
            throw new NotFoundException(`Media items not found in album: ${invalidIds.join(', ')}`);
        }

        // TODO: To persist order, add 'sortOrder' integer column to media schema
        // Then update each media item's sortOrder based on position in mediaIds array

        return { reordered: true, count: mediaIds.length };
    }
}
