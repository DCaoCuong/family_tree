/**
 * WatermelonDB Model — FamilyMember
 * Mirrors the backend `family_members` table.
 */

import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, text } from '@nozbe/watermelondb/decorators';

export class FamilyMember extends Model {
    static table = 'family_members';

    @text('remote_id') remoteId!: string;
    @text('tenant_id') tenantId!: string;
    @text('branch_id') branchId?: string;
    @text('full_name') fullName!: string;
    @text('birth_name') birthName?: string;
    @text('alias') alias?: string;
    @text('gender') gender!: string;
    @field('generation') generation!: number;
    @field('birth_date') birthDate?: number;
    @text('birth_date_lunar') birthDateLunar?: string;
    @field('death_date') deathDate?: number;
    @text('death_date_lunar') deathDateLunar?: string;
    @text('birth_place') birthPlace?: string;
    @text('current_place') currentPlace?: string;
    @text('occupation') occupation?: string;
    @text('biography') biography?: string;
    @text('avatar') avatar?: string;
    @text('path') path!: string;
    @text('father_id') fatherId?: string;
    @text('mother_id') motherId?: string;
    @text('spouse_id') spouseId?: string;

    @readonly @date('synced_at') syncedAt!: Date;
    @readonly @date('updated_at') updatedAt!: Date;
}
