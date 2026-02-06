/**
 * Update Post DTO
 */

import { IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { Visibility } from './create-post.dto';

export class UpdatePostDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    content?: string;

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
