/**
 * Traditions Module
 * CRUD operations for family traditions (truyền thống dòng họ)
 */

import { Module } from '@nestjs/common';
import { TraditionsService } from './traditions.service';
import { TraditionsController } from './traditions.controller';
import { DatabaseModule } from '../database/database.module';
import { CommonModule } from '../common/common.module';

@Module({
    imports: [DatabaseModule, CommonModule],
    controllers: [TraditionsController],
    providers: [TraditionsService],
    exports: [TraditionsService],
})
export class TraditionsModule { }
