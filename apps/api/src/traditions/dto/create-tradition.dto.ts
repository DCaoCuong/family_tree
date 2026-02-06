/**
 * Create Tradition DTO
 */

import { IsString, IsOptional, IsEnum } from 'class-validator';

export enum TraditionCategory {
    FESTIVAL = 'FESTIVAL',
    CEREMONY = 'CEREMONY',
    CUISINE = 'CUISINE',
    CRAFT = 'CRAFT',
    RULE = 'RULE',
    OTHER = 'OTHER',
}

export class CreateTraditionDto {
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsEnum(TraditionCategory)
    category: TraditionCategory;

    @IsOptional()
    @IsString()
    recurringDate?: string; // "1-15" = ngày 15 tháng 1 âm lịch
}
