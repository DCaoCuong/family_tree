/**
 * Media Module
 * CRUD operations for media/albums (ảnh, video)
 */

import { Module } from '@nestjs/common';
import { MediaService } from '@/media/media.service';
import { MediaController } from '@/media/media.controller';
import { AlbumsController } from '@/media/albums.controller';
import { DatabaseModule } from '@/database/database.module';

@Module({
    imports: [DatabaseModule],
    controllers: [MediaController, AlbumsController],
    providers: [MediaService],
    exports: [MediaService],
})
export class MediaModule { }
