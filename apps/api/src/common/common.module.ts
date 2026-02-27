/**
 * Common Module
 * Provides shared guards, decorators, and utilities
 */

import { Module } from '@nestjs/common';
import { TenantGuard, RolesGuard } from './guards';
import { DatabaseModule } from '../database/database.module';

@Module({
    imports: [DatabaseModule],
    providers: [TenantGuard, RolesGuard],
    exports: [TenantGuard, RolesGuard],
})
export class CommonModule { }
