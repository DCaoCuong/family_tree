/**
 * Family Tree Module
 * CRUD operations for family members
 */

import { Module } from '@nestjs/common';
import { FamilyTreeService } from '@/family-tree/family-tree.service';
import { FamilyTreeController } from '@/family-tree/family-tree.controller';
import { DatabaseModule } from '@/database/database.module';

@Module({
    imports: [DatabaseModule],
    controllers: [FamilyTreeController],
    providers: [FamilyTreeService],
    exports: [FamilyTreeService],
})
export class FamilyTreeModule { }
