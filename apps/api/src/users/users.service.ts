/**
 * Users Service
 * Handles user data operations with Drizzle
 */

import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { users } from '@repo/database/schema';

interface CreateUserData {
    email: string;
    name: string;
    passwordHash: string;
}

@Injectable()
export class UsersService {
    constructor(
        @Inject(forwardRef(() => DatabaseService))
        private readonly databaseService: DatabaseService
    ) { }

    /**
     * Find user by email
     */
    async findByEmail(email: string) {
        if (!this.databaseService?.db) {
            console.error('ERROR: DatabaseService or db is undefined in UsersService');
            throw new Error('Database connection is not ready');
        }

        const result = await this.databaseService.db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Find user by ID
     */
    async findById(id: string) {
        const result = await this.databaseService.db
            .select()
            .from(users)
            .where(eq(users.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Create new user
     */
    async create(data: CreateUserData) {
        const result = await this.databaseService.db
            .insert(users)
            .values({
                email: data.email,
                name: data.name,
                passwordHash: data.passwordHash,
            })
            .returning();

        return result[0];
    }

    /**
     * Update user
     */
    async update(id: string, data: Partial<Omit<CreateUserData, 'passwordHash'>>) {
        const result = await this.databaseService.db
            .update(users)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(users.id, id))
            .returning();

        return result[0];
    }
}
