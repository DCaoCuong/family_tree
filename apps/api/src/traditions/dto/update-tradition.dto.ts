/**
 * Update Tradition DTO
 */

import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TraditionCategory } from './create-tradition.dto';

export class UpdateTraditionDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsEnum(TraditionCategory)
    category?: TraditionCategory;

    @IsOptional()
    @IsString()
    recurringDate?: string;
}
