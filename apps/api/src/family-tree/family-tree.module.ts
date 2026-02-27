/**
 * Family Tree Module
 * CRUD operations for family members
 */

import { Module } from '@nestjs/common';
import { FamilyTreeService } from '@/family-tree/family-tree.service';
import { FamilyTreeController } from '@/family-tree/family-tree.controller';
import { DatabaseModule } from '@/database/database.module';
import { CommonModule } from '@/common/common.module';
import { TenantGuard } from '@/common/guards';

@Module({
    imports: [DatabaseModule, CommonModule],
    controllers: [FamilyTreeController],
    providers: [FamilyTreeService, TenantGuard],
    exports: [FamilyTreeService],
})
export class FamilyTreeModule { }
