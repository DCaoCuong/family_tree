/**
 * Posts Module
 * CRUD operations for posts and comments (blog/tin tức)
 */

import { Module } from '@nestjs/common';
import { PostsService } from '@/posts/posts.service';
import { PostsController } from '@/posts/posts.controller';
import { CommentsController } from '@/posts/comments.controller';
import { DatabaseModule } from '@/database/database.module';

@Module({
    imports: [DatabaseModule],
    controllers: [PostsController, CommentsController],
    providers: [PostsService],
    exports: [PostsService],
})
export class PostsModule { }
