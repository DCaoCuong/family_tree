/**
 * App Module
 * Root module for NestJS application
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TenantsModule } from './tenants/tenants.module';

@Module({
    imports: [
        // Load environment variables
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: ['.env.local', '.env'],
        }),

        // Core modules
        DatabaseModule,

        // Feature modules
        AuthModule,
        UsersModule,
        TenantsModule,
    ],
})
export class AppModule { }
