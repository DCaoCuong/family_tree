/**
 * Tenants Controller
 * API endpoints for tenant management
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard, RolesGuard } from '../common/guards';
import { Roles, CurrentTenant, CurrentUser } from '../common/decorators';

@Controller('tenants')
export class TenantsController {
    constructor(private readonly tenantsService: TenantsService) { }

    /**
     * POST /api/tenants
     * Create a new tenant (family)
     */
    @UseGuards(JwtAuthGuard)
    @Post()
    async create(@Body() dto: CreateTenantDto, @Request() req: { user: { sub: string } }) {
        return this.tenantsService.create(dto, req.user.sub);
    }

    /**
     * GET /api/tenants/my
     * Get current user's tenants
     */
    @UseGuards(JwtAuthGuard)
    @Get('my')
    async getMyTenants(@Request() req: { user: { sub: string } }) {
        return this.tenantsService.findByUserId(req.user.sub);
    }

    /**
     * GET /api/tenants/:slug
     * Get tenant by slug
     */
    @UseGuards(JwtAuthGuard)
    @Get(':slug')
    async findBySlug(@Param('slug') slug: string) {
        return this.tenantsService.findBySlug(slug);
    }

    /**
     * PATCH /api/tenants/:slug
     * Update tenant (ADMIN+ only)
     */
    @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':tenantSlug')
    async update(
        @CurrentTenant() tenant: { id: string },
        @Body() dto: Partial<CreateTenantDto>
    ) {
        return this.tenantsService.update(tenant.id, dto);
    }

    /**
     * GET /api/tenants/:slug/members
     * Get tenant members
     */
    @UseGuards(JwtAuthGuard, TenantGuard)
    @Get(':tenantSlug/members')
    async getMembers(@CurrentTenant() tenant: { id: string }) {
        return this.tenantsService.getMembers(tenant.id);
    }
}
