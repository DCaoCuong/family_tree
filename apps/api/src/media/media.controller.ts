/**
 * Media Controller
 * REST endpoints for media items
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
import { MediaService } from './media.service';
import { CreateMediaDto, UpdateMediaDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/media')
@UseGuards(JwtAuthGuard, TenantGuard)
export class MediaController {
    constructor(
        @Inject(MediaService)
        private readonly mediaService: MediaService
    ) { }

    /**
     * Create a new media item
     * POST /:tenantSlug/media
     */
    @Post()
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async create(
        @Request() req: any,
        @Body() dto: CreateMediaDto,
    ) {
        return this.mediaService.createMedia(req.tenant.id, dto);
    }

    /**
     * Get all media
     * GET /:tenantSlug/media
     */
    @Get()
    async findAll(
        @Request() req: any,
        @Query('albumId') albumId?: string,
        @Query('memberId') memberId?: string,
        @Query('eventId') eventId?: string,
    ) {
        return this.mediaService.findAllMedia(req.tenant.id, albumId, memberId, eventId);
    }

    /**
     * Get media by member
     * GET /:tenantSlug/media/member/:memberId
     */
    @Get('member/:memberId')
    async getByMember(
        @Request() req: any,
        @Param('memberId') memberId: string,
    ) {
        return this.mediaService.getByMember(req.tenant.id, memberId);
    }

    /**
     * Get media by event
     * GET /:tenantSlug/media/event/:eventId
     */
    @Get('event/:eventId')
    async getByEvent(
        @Request() req: any,
        @Param('eventId') eventId: string,
    ) {
        return this.mediaService.getByEvent(req.tenant.id, eventId);
    }

    /**
     * Get a single media item
     * GET /:tenantSlug/media/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.mediaService.findOneMedia(req.tenant.id, id);
    }

    /**
     * Update a media item
     * PATCH /:tenantSlug/media/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateMediaDto,
    ) {
        return this.mediaService.updateMedia(req.tenant.id, id, dto);
    }

    /**
     * Delete a media item
     * DELETE /:tenantSlug/media/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.mediaService.removeMedia(req.tenant.id, id);
    }
}
