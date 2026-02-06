/**
 * Create Media DTO
 */

import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';

export enum AttachableType {
    FAMILY_MEMBER = 'FAMILY_MEMBER',
    EVENT = 'EVENT',
    TRADITION = 'TRADITION',
    POST = 'POST',
    ALBUM = 'ALBUM',
}

export class CreateMediaDto {
    @IsString()
    url: string;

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
