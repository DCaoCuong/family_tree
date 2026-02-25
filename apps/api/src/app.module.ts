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
import { FamilyTreeModule } from './family-tree/family-tree.module';
import { BranchesModule } from './branches/branches.module';
import { TimelineModule } from './timeline/timeline.module';
import { TraditionsModule } from './traditions/traditions.module';
import { MediaModule } from './media/media.module';
import { PostsModule } from './posts/posts.module';
import { ExportModule } from './export/export.module';

@Module({
    imports: [
        // Load environment variables
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: ['.env'],
        }),

        // Core modules
        DatabaseModule,

        // Feature modules
        AuthModule,
        UsersModule,
        TenantsModule,
        FamilyTreeModule,
        BranchesModule,
        TimelineModule,
        TraditionsModule,
        MediaModule,
        PostsModule,
        ExportModule,
    ],
})
export class AppModule { }

