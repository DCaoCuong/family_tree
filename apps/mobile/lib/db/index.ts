/**
 * WatermelonDB Database Initialization
 * Sets up the SQLiteAdapter and exports the Database instance.
 */

import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { dbSchema } from './schema';

// Models
import { FamilyMember } from './models/FamilyMember';
import { TimelineEvent } from './models/TimelineEvent';
import { Tradition } from './models/Tradition';
import { Album } from './models/Album';
import { Media } from './models/Media';
import { Post } from './models/Post';

const adapter = new SQLiteAdapter({
    schema: dbSchema,
    // JSI mode for better performance on React Native
    jsi: true,
    // Uncomment to enable migration support when schema version increments:
    // migrations,
    onSetUpError: (error) => {
        console.error('[WatermelonDB] Setup error:', error);
    },
});

export const database = new Database({
    adapter,
    modelClasses: [
        FamilyMember,
        TimelineEvent,
        Tradition,
        Album,
        Media,
        Post,
    ],
});

// Re-export models for convenience
export { FamilyMember, TimelineEvent, Tradition, Album, Media, Post };
