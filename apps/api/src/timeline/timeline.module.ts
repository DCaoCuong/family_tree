/**
 * Timeline Module
 * CRUD operations for timeline events (sự kiện lịch sử)
 */

import { Module } from '@nestjs/common';
import { TimelineService } from '@/timeline/timeline.service';
import { TimelineController } from '@/timeline/timeline.controller';
import { DatabaseModule } from '@/database/database.module';

@Module({
    imports: [DatabaseModule],
    controllers: [TimelineController],
    providers: [TimelineService],
    exports: [TimelineService],
})
export class TimelineModule { }
