/**
 * Update Family Member DTO
 */

import {
    IsString,
    IsOptional,
    IsInt,
    Min,
    IsEnum,
    IsDateString,
    IsNumber,
} from 'class-validator';
import { Gender } from './create-family-member.dto';

export class UpdateFamilyMemberDto {
    @IsOptional()
    @IsString()
    fullName?: string;

    @IsOptional()
    @IsString()
    birthName?: string;

    @IsOptional()
    @IsString()
    alias?: string;

    @IsOptional()
    @IsString()
    posthumousName?: string;

    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;

    @IsOptional()
    @IsInt()
    @Min(1)
    generation?: number;

    @IsOptional()
    @IsDateString()
    birthDate?: string;

    @IsOptional()
    @IsString()
    birthDateLunar?: string;

    @IsOptional()
    @IsDateString()
    deathDate?: string;

    @IsOptional()
    @IsString()
    deathDateLunar?: string;

    @IsOptional()
    @IsString()
    birthPlace?: string;

    @IsOptional()
    @IsString()
    currentPlace?: string;

    @IsOptional()
    @IsNumber()
    birthLatitude?: number;

    @IsOptional()
    @IsNumber()
    birthLongitude?: number;

    @IsOptional()
    @IsNumber()
    currentLatitude?: number;

    @IsOptional()
    @IsNumber()
    currentLongitude?: number;

    @IsOptional()
    @IsString()
    occupation?: string;

    @IsOptional()
    @IsString()
    biography?: string;

    @IsOptional()
    @IsString()
    avatar?: string;

    @IsOptional()
    @IsString()
    branchId?: string;

    @IsOptional()
    @IsString()
    fatherId?: string;

    @IsOptional()
    @IsString()
    motherId?: string;

    @IsOptional()
    @IsString()
    spouseId?: string;
}

