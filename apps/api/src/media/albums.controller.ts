/**
 * Albums Controller
 * REST endpoints for albums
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
    Inject,
} from '@nestjs/common';
import { MediaService } from './media.service';
import { CreateAlbumDto, UpdateAlbumDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/albums')
@UseGuards(JwtAuthGuard, TenantGuard)
export class AlbumsController {
    constructor(
        @Inject(MediaService)
        private readonly mediaService: MediaService
    ) { }

    /**
     * Create a new album
     * POST /:tenantSlug/albums
     */
    @Post()
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async create(
        @Request() req: any,
        @Body() dto: CreateAlbumDto,
    ) {
        return this.mediaService.createAlbum(req.tenant.id, dto);
    }

    /**
     * Get all albums
     * GET /:tenantSlug/albums
     */
    @Get()
    async findAll(@Request() req: any) {
        return this.mediaService.findAllAlbums(req.tenant.id);
    }

    /**
     * Get a single album with media
     * GET /:tenantSlug/albums/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.mediaService.getAlbumWithMedia(req.tenant.id, id);
    }

    /**
     * Update an album
     * PATCH /:tenantSlug/albums/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateAlbumDto,
    ) {
        return this.mediaService.updateAlbum(req.tenant.id, id, dto);
    }

    /**
     * Delete an album
     * DELETE /:tenantSlug/albums/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.mediaService.removeAlbum(req.tenant.id, id);
    }

    /**
     * Reorder media in an album
     * PATCH /:tenantSlug/albums/:id/reorder
     */
    @Patch(':id/reorder')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async reorderMedia(
        @Request() req: any,
        @Param('id') id: string,
        @Body() body: { mediaIds: string[] },
    ) {
        return this.mediaService.reorderMedia(req.tenant.id, id, body.mediaIds);
    }
}
