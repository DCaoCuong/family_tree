/**
 * Create Comment DTO
 */

import { IsString } from 'class-validator';

export class CreateCommentDto {
    @IsString()
    content: string;
}
