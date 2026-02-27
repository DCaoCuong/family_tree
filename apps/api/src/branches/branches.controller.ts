/**
 * Branches Controller
 * REST endpoints for branches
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
import { BranchesService } from './branches.service';
import { CreateBranchDto, UpdateBranchDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/branches')
@UseGuards(JwtAuthGuard, TenantGuard)
export class BranchesController {
    constructor(
        @Inject(BranchesService)
        private readonly branchesService: BranchesService
    ) { }

    /**
     * Create a new branch
     * POST /:tenantSlug/branches
     */
    @Post()
    @Roles('OWNER', 'ADMIN')
    async create(
        @Request() req: any,
        @Body() dto: CreateBranchDto,
    ) {
        return this.branchesService.create(req.tenant.id, dto);
    }

    /**
     * Get all branches
     * GET /:tenantSlug/branches
     */
    @Get()
    async findAll(@Request() req: any) {
        return this.branchesService.findAll(req.tenant.id);
    }

    /**
     * Get a single branch
     * GET /:tenantSlug/branches/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.branchesService.findOne(req.tenant.id, id);
    }

    /**
     * Get members in a branch
     * GET /:tenantSlug/branches/:id/members
     */
    @Get(':id/members')
    async getMembers(
        @Request() req: any,
        @Param('id') id: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.branchesService.getMembers(
            req.tenant.id,
            id,
            page || 1,
            limit || 20,
        );
    }

    /**
     * Update a branch
     * PATCH /:tenantSlug/branches/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateBranchDto,
    ) {
        return this.branchesService.update(req.tenant.id, id, dto);
    }

    /**
     * Delete a branch
     * DELETE /:tenantSlug/branches/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.branchesService.remove(req.tenant.id, id);
    }

    /**
     * Reorder branches
     * PATCH /:tenantSlug/branches/reorder
     */
    @Patch('reorder')
    @Roles('OWNER', 'ADMIN')
    async reorder(
        @Request() req: any,
        @Body() body: { branchIds: string[] },
    ) {
        return this.branchesService.reorder(req.tenant.id, body.branchIds);
    }

    /**
     * Get branch permissions for current user
     * GET /:tenantSlug/branches/:id/permissions
     */
    @Get(':id/permissions')
    async getPermissions(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.branchesService.getPermissions(id, req.tenantMembership?.id);
    }

    /**
     * Set branch permissions for a user
     * PATCH /:tenantSlug/branches/:id/permissions/:tenantUserId
     */
    @Patch(':id/permissions/:tenantUserId')
    @Roles('OWNER', 'ADMIN')
    async setPermissions(
        @Param('id') id: string,
        @Param('tenantUserId') tenantUserId: string,
        @Body() permissions: { canEdit?: boolean; canDelete?: boolean; canInvite?: boolean },
    ) {
        return this.branchesService.setPermissions(id, tenantUserId, permissions);
    }
}
