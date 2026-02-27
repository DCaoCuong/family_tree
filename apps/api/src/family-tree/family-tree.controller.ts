/**
 * Family Tree Controller
 * REST endpoints for family members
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
import { FamilyTreeService } from './family-tree.service';
import { CreateFamilyMemberDto, UpdateFamilyMemberDto, QueryFamilyMemberDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller(':tenantSlug/family-members')
@UseGuards(JwtAuthGuard, TenantGuard)
export class FamilyTreeController {
    constructor(
        @Inject(FamilyTreeService)
        private readonly familyTreeService: FamilyTreeService
    ) { }

    /**
     * Create a new family member
     * POST /:tenantSlug/family-members
     */
    @Post()
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async create(
        @Request() req: any,
        @Body() dto: CreateFamilyMemberDto,
    ) {
        return this.familyTreeService.create(req.tenant.id, dto);
    }

    /**
     * Get all family members (paginated)
     * GET /:tenantSlug/family-members
     */
    @Get()
    async findAll(
        @Request() req: any,
        @Query() query: QueryFamilyMemberDto,
    ) {
        return this.familyTreeService.findAll(req.tenant.id, query);
    }

    /**
     * Get family tree structure
     * GET /:tenantSlug/family-members/tree
     */
    @Get('tree')
    async getTree(
        @Request() req: any,
        @Query('rootId') rootId?: string,
        @Query('maxGenerations') maxGenerations?: number,
    ) {
        return this.familyTreeService.getTree(
            req.tenant.id,
            rootId,
            maxGenerations || 5,
        );
    }

    /**
     * Get a single family member
     * GET /:tenantSlug/family-members/:id
     */
    @Get(':id')
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.familyTreeService.findOne(req.tenant.id, id);
    }

    /**
     * Get ancestors of a member
     * GET /:tenantSlug/family-members/:id/ancestors
     */
    @Get(':id/ancestors')
    async getAncestors(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.familyTreeService.getAncestors(req.tenant.id, id);
    }

    /**
     * Get descendants of a member
     * GET /:tenantSlug/family-members/:id/descendants
     */
    @Get(':id/descendants')
    async getDescendants(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.familyTreeService.getDescendants(req.tenant.id, id);
    }

    /**
     * Get children of a member
     * GET /:tenantSlug/family-members/:id/children
     */
    @Get(':id/children')
    async getChildren(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.familyTreeService.getChildren(req.tenant.id, id);
    }

    /**
     * Get siblings of a member
     * GET /:tenantSlug/family-members/:id/siblings
     */
    @Get(':id/siblings')
    async getSiblings(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.familyTreeService.getSiblings(req.tenant.id, id);
    }

    /**
     * Update a family member
     * PATCH /:tenantSlug/family-members/:id
     */
    @Patch(':id')
    @Roles('OWNER', 'ADMIN', 'EDITOR')
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateFamilyMemberDto,
    ) {
        return this.familyTreeService.update(req.tenant.id, id, dto);
    }

    /**
     * Delete a family member
     * DELETE /:tenantSlug/family-members/:id
     */
    @Delete(':id')
    @Roles('OWNER', 'ADMIN')
    async remove(
        @Request() req: any,
        @Param('id') id: string,
    ) {
        return this.familyTreeService.remove(req.tenant.id, id);
    }
}
