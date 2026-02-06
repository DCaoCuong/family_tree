/**
 * Update Album DTO
 */

import { IsString, IsOptional } from 'class-validator';

export class UpdateAlbumDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    coverUrl?: string;
}
