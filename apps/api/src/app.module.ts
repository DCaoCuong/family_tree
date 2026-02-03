import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: ['.env.local', '.env'],
        }),
        // TODO: Add modules here
        // AuthModule,
        // TenantsModule,
        // UsersModule,
        // FamilyTreeModule,
        // BranchesModule,
        // TimelineModule,
        // TraditionsModule,
        // MediaModule,
        // AlbumsModule,
        // PostsModule,
        // SearchModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
