/**
 * Traditions Controller
 * REST endpoints for traditions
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
import { TraditionsService } from './traditions.service';
import { CreateTraditionDto, UpdateTraditionDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/traditions')
@UseGuards(JwtAuthGuard, TenantGuard)
export class TraditionsController {
    constructor(
        @Inject(TraditionsService)
        private readonly traditionsService: TraditionsService
    ) { }

    /**
     * Create a new tradition
     * POST /:tenantSlug/traditions
     */
    @Post()
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async create(
        @Request() req: any,
        @Body() dto: CreateTraditionDto,
    ) {
        return this.traditionsService.create(req.tenant.id, dto);
    }

    /**
     * Get all traditions
     * GET /:tenantSlug/traditions
     */
    @Get()
    async findAll(
        @Request() req: any,
        @Query('category') category?: string,
        @Query('search') search?: string,
    ) {
        return this.traditionsService.findAll(req.tenant.id, category, search);
    }

    /**
     * Get traditions grouped by category
     * GET /:tenantSlug/traditions/grouped
     */
    @Get('grouped')
    async getGrouped(@Request() req: any) {
        return this.traditionsService.getGroupedByCategory(req.tenant.id);
    }

    /**
     * Get traditions with recurring dates
     * GET /:tenantSlug/traditions/recurring
     */
    @Get('recurring')
    async getRecurring(@Request() req: any) {
        return this.traditionsService.getRecurring(req.tenant.id);
    }

    /**
     * Get traditions by lunar month
     * GET /:tenantSlug/traditions/month/:month
     */
    @Get('month/:month')
    async getByMonth(
        @Request() req: any,
        @Param('month') month: string,
    ) {
        return this.traditionsService.getByLunarMonth(req.tenant.id, parseInt(month, 10));
    }

    /**
     * Get a single tradition
     * GET /:tenantSlug/traditions/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.traditionsService.findOne(req.tenant.id, id);
    }

    /**
     * Update a tradition
     * PATCH /:tenantSlug/traditions/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateTraditionDto,
    ) {
        return this.traditionsService.update(req.tenant.id, id, dto);
    }

    /**
     * Delete a tradition
     * DELETE /:tenantSlug/traditions/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.traditionsService.remove(req.tenant.id, id);
    }
}
