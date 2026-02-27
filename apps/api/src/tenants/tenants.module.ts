/**
 * Tenants Module
 * Manages tenant (family) CRUD operations
 */

import { Module } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { DatabaseModule } from '../database/database.module';
import { CommonModule } from '../common/common.module';
import { UsersModule } from '../users/users.module';

console.log('🔍 TenantsModule file is being loaded');

@Module({
    imports: [DatabaseModule, CommonModule, UsersModule],
    controllers: [TenantsController],
    providers: [TenantsService],
    exports: [TenantsService],
})
export class TenantsModule {
    constructor() {
        console.log('✅ TenantsModule constructor called');
    }
}
