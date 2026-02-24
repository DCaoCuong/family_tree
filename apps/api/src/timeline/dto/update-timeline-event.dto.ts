/**
 * Update Timeline Event DTO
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
import { EventType } from './create-timeline-event.dto';

export class UpdateTimelineEventDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsEnum(EventType)
    eventType?: EventType;

    @IsOptional()
    @IsDateString()
    eventDate?: string;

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
