/**
 * Timeline Controller
 * REST endpoints for timeline events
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
import { TimelineService } from './timeline.service';
import { CreateTimelineEventDto, UpdateTimelineEventDto, QueryTimelineEventDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/timeline')
@UseGuards(JwtAuthGuard, TenantGuard)
export class TimelineController {
    constructor(
        @Inject(TimelineService)
        private readonly timelineService: TimelineService
    ) { }

    /**
     * Create a new timeline event
     * POST /:tenantSlug/timeline
     */
    @Post()
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async create(
        @Request() req: any,
        @Body() dto: CreateTimelineEventDto,
    ) {
        return this.timelineService.create(req.tenant.id, dto);
    }

    /**
     * Get all timeline events (filtered)
     * GET /:tenantSlug/timeline
     */
    @Get()
    async findAll(
        @Request() req: any,
        @Query() query: QueryTimelineEventDto,
    ) {
        return this.timelineService.findAll(req.tenant.id, query);
    }

    /**
     * Get upcoming events
     * GET /:tenantSlug/timeline/upcoming
     */
    @Get('upcoming')
    async getUpcoming(
        @Request() req: any,
        @Query('days') days?: number,
    ) {
        return this.timelineService.getUpcoming(req.tenant.id, days || 30);
    }

    /**
     * Get events grouped by type
     * GET /:tenantSlug/timeline/grouped
     */
    @Get('grouped')
    async getGrouped(@Request() req: any) {
        return this.timelineService.getGroupedByType(req.tenant.id);
    }

    /**
     * Get events for a specific year
     * GET /:tenantSlug/timeline/year/:year
     */
    @Get('year/:year')
    async getByYear(
        @Request() req: any,
        @Param('year') year: string,
    ) {
        return this.timelineService.getByYear(req.tenant.id, parseInt(year, 10));
    }

    /**
     * Get events for a member
     * GET /:tenantSlug/timeline/member/:memberId
     */
    @Get('member/:memberId')
    async getByMember(
        @Request() req: any,
        @Param('memberId') memberId: string,
    ) {
        return this.timelineService.getByMember(req.tenant.id, memberId);
    }

    /**
     * Get a single timeline event
     * GET /:tenantSlug/timeline/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.timelineService.findOne(req.tenant.id, id);
    }

    /**
     * Update a timeline event
     * PATCH /:tenantSlug/timeline/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateTimelineEventDto,
    ) {
        return this.timelineService.update(req.tenant.id, id, dto);
    }

    /**
     * Delete a timeline event
     * DELETE /:tenantSlug/timeline/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.timelineService.remove(req.tenant.id, id);
    }
}
