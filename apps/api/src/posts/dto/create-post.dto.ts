/**
 * Create Post DTO
 */

import { IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';

export enum Visibility {
    PUBLIC = 'PUBLIC',
    FAMILY = 'FAMILY',
    PRIVATE = 'PRIVATE',
}

export class CreatePostDto {
    @IsString()
    title: string;

    @IsString()
    content: string;

    @IsOptional()
    @IsString()
    excerpt?: string;

    @IsOptional()
    @IsString()
    slug?: string;

    @IsOptional()
    @IsEnum(Visibility)
    visibility?: Visibility;

    @IsOptional()
    @IsBoolean()
    published?: boolean;
}
