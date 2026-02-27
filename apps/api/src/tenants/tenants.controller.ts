/**
 * Tenants Controller
 * API endpoints for tenant management
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    BadRequestException,
    NotFoundException,
    UseGuards,
    Request,
} from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { UsersService } from '../users/users.service';
import { CreateTenantDto, AddTenantMemberDto, UpdateTenantMemberDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard, RolesGuard } from '../common/guards';
import { Roles, CurrentTenant, CurrentUser } from '../common/decorators';

@Controller('tenants')
export class TenantsController {
    constructor(
        private readonly tenantsService: TenantsService,
        private readonly usersService: UsersService,
    ) {
        console.log('TenantsController initialized');
        console.log('tenantsService:', tenantsService);
        console.log('tenantsService methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(tenantsService || {})));
    }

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

    /**
     * POST /api/tenants/:tenantSlug/members
     * Add a member to a tenant (OWNER/ADMIN only)
     */
    @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
    @Roles('ADMIN')
    @Post(':tenantSlug/members')
    async addMember(
        @CurrentTenant() tenant: { id: string },
        @Body() dto: AddTenantMemberDto,
    ) {
        if (!dto.userId && !dto.email) {
            throw new BadRequestException('userId or email is required');
        }

        let userId = dto.userId;

        if (!userId && dto.email) {
            const user = await this.usersService.findByEmail(dto.email);
            if (!user) {
                throw new NotFoundException('User not found');
            }
            userId = user.id;
        }

        return this.tenantsService.addMember(tenant.id, userId as string, dto.role);
    }

    /**
     * PATCH /api/tenants/:tenantSlug/members/:userId
     * Update member role (ADMIN+ only)
     */
    @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':tenantSlug/members/:userId')
    async updateMember(
        @CurrentTenant() tenant: { id: string },
        @Param('userId') userId: string,
        @Body() dto: UpdateTenantMemberDto,
    ) {
        return this.tenantsService.updateMember(tenant.id, userId, dto.role);
    }

    /**
     * DELETE /api/tenants/:tenantSlug/members/:userId
     * Remove member from tenant (ADMIN+ only)
     */
    @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
    @Roles('ADMIN')
    @Delete(':tenantSlug/members/:userId')
    async removeMember(
        @CurrentTenant() tenant: { id: string },
        @Param('userId') userId: string,
    ) {
        return this.tenantsService.removeMember(tenant.id, userId);
    }
}
