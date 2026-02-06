/**
 * Create Branch DTO
 */

import { IsString, IsOptional, IsInt, Min } from 'class-validator';

export class CreateBranchDto {
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;
}
