/**
 * Posts Controller
 * REST endpoints for posts
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
    Inject,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/posts')
@UseGuards(JwtAuthGuard, TenantGuard)
export class PostsController {
    constructor(
        @Inject(PostsService)
        private readonly postsService: PostsService
    ) { }

    /**
     * Create a new post
     * POST /:tenantSlug/posts
     */
    @Post()
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async create(
        @Request() req: any,
        @Body() dto: CreatePostDto,
    ) {
        return this.postsService.create(req.tenant.id, req.user.id, dto);
    }

    /**
     * Get all posts
     * GET /:tenantSlug/posts
     */
    @Get()
    async findAll(
        @Request() req: any,
        @Query('published') published?: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        const publishedOnly = published === 'true';
        return this.postsService.findAll(
            req.tenant.id,
            publishedOnly,
            page || 1,
            limit || 20,
        );
    }

    /**
     * Get post by slug
     * GET /:tenantSlug/posts/by-slug/:slug
     */
    @Get('by-slug/:slug')
    async findBySlug(
        @Request() req: any,
        @Param('slug') slug: string,
    ) {
        return this.postsService.findBySlug(req.tenant.id, slug);
    }

    /**
     * Get a single post with comments
     * GET /:tenantSlug/posts/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.postsService.getWithComments(req.tenant.id, id);
    }

    /**
     * Update a post
     * PATCH /:tenantSlug/posts/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdatePostDto,
    ) {
        return this.postsService.update(req.tenant.id, id, req.user.id, dto);
    }

    /**
     * Delete a post
     * DELETE /:tenantSlug/posts/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        const isAdmin = ['OWNER', 'ADMIN'].includes(req.tenantMembership?.role);
        return this.postsService.remove(req.tenant.id, id, req.user.id, isAdmin);
    }
}
