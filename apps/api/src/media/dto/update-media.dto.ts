/**
 * Update Media DTO
 */

import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';
import { AttachableType } from './create-media.dto';

export class UpdateMediaDto {
    @IsOptional()
    @IsString()
    url?: string;

    @IsOptional()
    @IsString()
    thumbnailUrl?: string;

    @IsOptional()
    @IsString()
    mimeType?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    fileSize?: number;

    @IsOptional()
    @IsString()
    caption?: string;

    @IsOptional()
    @IsEnum(AttachableType)
    attachableType?: AttachableType;

    @IsOptional()
    @IsString()
    attachableId?: string;

    @IsOptional()
    @IsString()
    albumId?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;
}
