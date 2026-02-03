/**
 * Database Service
 * Wraps Drizzle ORM client for dependency injection
 */

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@repo/database/schema';

export type DrizzleDB = ReturnType<typeof drizzle<typeof schema>>;

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private client: ReturnType<typeof postgres>;
    private _db: DrizzleDB;

    get db(): DrizzleDB {
        return this._db;
    }

    async onModuleInit() {
        const connectionString = process.env.DATABASE_URL;

        if (!connectionString) {
            throw new Error('DATABASE_URL environment variable is not set');
        }

        this.client = postgres(connectionString, {
            max: 10,
            idle_timeout: 20,
            connect_timeout: 10,
        });

        this._db = drizzle(this.client, { schema });
    }

    async onModuleDestroy() {
        await this.client?.end();
    }
}
