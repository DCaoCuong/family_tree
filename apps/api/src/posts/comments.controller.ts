/**
 * Comments Controller
 * REST endpoints for comments (nested under posts)
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreateCommentDto, UpdateCommentDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';

@Controller(':tenantSlug/posts/:postId/comments')
@UseGuards(JwtAuthGuard, TenantGuard)
export class CommentsController {
    constructor(private readonly postsService: PostsService) { }

    /**
     * Create a comment
     * POST /:tenantSlug/posts/:postId/comments
     */
    @Post()
    async create(
        @Request() req: any,
        @Param('postId') postId: string,
        @Body() dto: CreateCommentDto,
    ) {
        // Verify post exists in tenant
        await this.postsService.findOne(req.tenant.id, postId);
        return this.postsService.createComment(postId, req.user.id, dto);
    }

    /**
     * Get all comments for a post
     * GET /:tenantSlug/posts/:postId/comments
     */
    @Get()
    async findAll(
        @Request() req: any,
        @Param('postId') postId: string,
    ) {
        // Verify post exists in tenant
        await this.postsService.findOne(req.tenant.id, postId);
        return this.postsService.getComments(postId);
    }

    /**
     * Update a comment
     * PATCH /:tenantSlug/posts/:postId/comments/:id
     */
    @Patch(':id')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateCommentDto,
    ) {
        return this.postsService.updateComment(id, req.user.id, dto);
    }

    /**
     * Delete a comment
     * DELETE /:tenantSlug/posts/:postId/comments/:id
     */
    @Delete(':id')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        const isAdmin = ['OWNER', 'ADMIN'].includes(req.tenantMembership?.role);
        return this.postsService.removeComment(id, req.user.id, isAdmin);
    }
}
