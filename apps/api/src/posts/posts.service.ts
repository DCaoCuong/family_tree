/**
 * Posts Service
 * Business logic for posts and comments CRUD with slug generation
 */

import { Injectable, NotFoundException, ForbiddenException, ConflictException, Inject } from '@nestjs/common';
import { eq, and, sql, desc, asc } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { posts, comments } from '@repo/database/schema';
import { CreatePostDto, UpdatePostDto, CreateCommentDto, UpdateCommentDto } from './dto';

@Injectable()
export class PostsService {
    constructor(
        @Inject(DatabaseService)
        private readonly db: DatabaseService
    ) { }

    // ==================== UTILITY ====================

    /**
     * Generate a slug from title
     */
    private generateSlug(title: string): string {
        return title
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'd')
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim();
    }

    /**
     * Ensure unique slug within tenant
     */
    private async ensureUniqueSlug(tenantId: string, baseSlug: string, excludeId?: string): Promise<string> {
        let slug = baseSlug;
        let counter = 1;

        while (true) {
            const conditions: any[] = [
                eq(posts.tenantId, tenantId),
                eq(posts.slug, slug),
            ];

            if (excludeId) {
                conditions.push(sql`${posts.id} != ${excludeId}`);
            }

            const existing = await this.db.db
                .select({ id: posts.id })
                .from(posts)
                .where(and(...conditions))
                .limit(1);

            if (!existing[0]) {
                return slug;
            }

            slug = `${baseSlug}-${counter}`;
            counter++;
        }
    }

    // ==================== POSTS ====================

    /**
     * Create a new post
     */
    async create(tenantId: string, authorId: string, dto: CreatePostDto) {
        // Generate slug
        const baseSlug = dto.slug || this.generateSlug(dto.title);
        const slug = await this.ensureUniqueSlug(tenantId, baseSlug);

        const [post] = await this.db.db
            .insert(posts)
            .values({
                tenantId,
                authorId,
                title: dto.title,
                content: dto.content,
                excerpt: dto.excerpt,
                slug,
                visibility: dto.visibility || 'FAMILY',
                published: dto.published || false,
                publishedAt: dto.published ? new Date() : null,
            })
            .returning();

        return post;
    }

    /**
     * Find all posts for a tenant
     */
    async findAll(tenantId: string, publishedOnly = false, page = 1, limit = 20) {
        const offset = (page - 1) * limit;

        const conditions: any[] = [eq(posts.tenantId, tenantId)];

        if (publishedOnly) {
            conditions.push(eq(posts.published, true));
        }

        const [postList, countResult] = await Promise.all([
            this.db.db
                .select()
                .from(posts)
                .where(and(...conditions))
                .orderBy(desc(posts.createdAt))
                .limit(limit)
                .offset(offset),
            this.db.db
                .select({ count: sql<number>`count(*)` })
                .from(posts)
                .where(and(...conditions)),
        ]);

        const total = Number(countResult[0]?.count ?? 0);

        return {
            data: postList,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Find one post by ID
     */
    async findOne(tenantId: string, id: string) {
        const [post] = await this.db.db
            .select()
            .from(posts)
            .where(and(
                eq(posts.id, id),
                eq(posts.tenantId, tenantId)
            ))
            .limit(1);

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    /**
     * Find post by slug
     */
    async findBySlug(tenantId: string, slug: string) {
        const [post] = await this.db.db
            .select()
            .from(posts)
            .where(and(
                eq(posts.slug, slug),
                eq(posts.tenantId, tenantId)
            ))
            .limit(1);

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    /**
     * Get post with comments
     */
    async getWithComments(tenantId: string, id: string) {
        const post = await this.findOne(tenantId, id);

        const commentList = await this.db.db
            .select()
            .from(comments)
            .where(eq(comments.postId, id))
            .orderBy(asc(comments.createdAt));

        return {
            ...post,
            comments: commentList,
            commentCount: commentList.length,
        };
    }

    /**
     * Update a post
     */
    async update(tenantId: string, id: string, authorId: string, dto: UpdatePostDto) {
        const post = await this.findOne(tenantId, id);

        // Check ownership
        if (post.authorId !== authorId) {
            throw new ForbiddenException('You can only edit your own posts');
        }

        const updateData: any = { updatedAt: new Date() };

        if (dto.title) updateData.title = dto.title;
        if (dto.content) updateData.content = dto.content;
        if (dto.excerpt !== undefined) updateData.excerpt = dto.excerpt;
        if (dto.visibility) updateData.visibility = dto.visibility;

        if (dto.slug) {
            updateData.slug = await this.ensureUniqueSlug(tenantId, dto.slug, id);
        }

        if (dto.published !== undefined) {
            updateData.published = dto.published;
            if (dto.published && !post.publishedAt) {
                updateData.publishedAt = new Date();
            }
        }

        const [updated] = await this.db.db
            .update(posts)
            .set(updateData)
            .where(and(
                eq(posts.id, id),
                eq(posts.tenantId, tenantId)
            ))
            .returning();

        return updated;
    }

    /**
     * Delete a post
     */
    async remove(tenantId: string, id: string, authorId: string, isAdmin = false) {
        const post = await this.findOne(tenantId, id);

        // Check ownership or admin
        if (post.authorId !== authorId && !isAdmin) {
            throw new ForbiddenException('You can only delete your own posts');
        }

        await this.db.db
            .delete(posts)
            .where(and(
                eq(posts.id, id),
                eq(posts.tenantId, tenantId)
            ));

        return { deleted: true };
    }

    // ==================== COMMENTS ====================

    /**
     * Create a comment
     */
    async createComment(postId: string, authorId: string, dto: CreateCommentDto) {
        const [comment] = await this.db.db
            .insert(comments)
            .values({
                postId,
                authorId,
                content: dto.content,
            })
            .returning();

        return comment;
    }

    /**
     * Get comments for a post
     */
    async getComments(postId: string) {
        const commentList = await this.db.db
            .select()
            .from(comments)
            .where(eq(comments.postId, postId))
            .orderBy(asc(comments.createdAt));

        return commentList;
    }

    /**
     * Find one comment
     */
    async findOneComment(id: string) {
        const [comment] = await this.db.db
            .select()
            .from(comments)
            .where(eq(comments.id, id))
            .limit(1);

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        return comment;
    }

    /**
     * Update a comment
     */
    async updateComment(id: string, authorId: string, dto: UpdateCommentDto) {
        const comment = await this.findOneComment(id);

        if (comment.authorId !== authorId) {
            throw new ForbiddenException('You can only edit your own comments');
        }

        const [updated] = await this.db.db
            .update(comments)
            .set({
                content: dto.content,
                updatedAt: new Date(),
            })
            .where(eq(comments.id, id))
            .returning();

        return updated;
    }

    /**
     * Delete a comment
     */
    async removeComment(id: string, authorId: string, isAdmin = false) {
        const comment = await this.findOneComment(id);

        if (comment.authorId !== authorId && !isAdmin) {
            throw new ForbiddenException('You can only delete your own comments');
        }

        await this.db.db
            .delete(comments)
            .where(eq(comments.id, id));

        return { deleted: true };
    }
}
