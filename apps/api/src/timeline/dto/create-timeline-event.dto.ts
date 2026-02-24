/**
 * Create Timeline Event DTO
 */

import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    IsInt,
    Min,
    Max,
    IsNumber,
} from 'class-validator';

export enum EventType {
    BIRTH = 'BIRTH',
    DEATH = 'DEATH',
    MARRIAGE = 'MARRIAGE',
    ACHIEVEMENT = 'ACHIEVEMENT',
    MIGRATION = 'MIGRATION',
    HISTORICAL = 'HISTORICAL',
    OTHER = 'OTHER',
}

export class CreateTimelineEventDto {
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsEnum(EventType)
    eventType: EventType;

    @IsDateString()
    eventDate: string;

    @IsOptional()
    @IsString()
    eventDateLunar?: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsNumber()
    latitude?: number;

    @IsOptional()
    @IsNumber()
    longitude?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    importance?: number;

    @IsOptional()
    @IsString()
    memberId?: string;
}
