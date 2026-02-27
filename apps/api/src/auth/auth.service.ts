/**
 * Auth Service
 * Handles user authentication logic
 */

import { Injectable, UnauthorizedException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    @Inject(JwtService)
    private readonly jwtService: JwtService;

    constructor(
        @Inject(forwardRef(() => UsersService))
        private readonly usersService: UsersService,
    ) { }

    /**
     * Validate user credentials
     */
    async validateUser(email: string, password: string): Promise<{ id: string; email: string; name: string } | null> {
        console.log(`DEBUG: Attempting to validate user: ${email}`);
        if (!this.usersService) {
            console.error('ERROR: usersService is undefined in AuthService');
            throw new Error('Internal authentication error: usersService not initialized');
        }

        const user = await this.usersService.findByEmail(email);

        if (!user) {
            console.warn(`DEBUG: User not found for email: ${email}`);
            return null;
        }

        console.log(`DEBUG: User found, comparing passwords for: ${email}`);
        const isValid = await bcrypt.compare(password, user.passwordHash);

        if (!isValid) {
            console.warn(`DEBUG: Password mismatch for user: ${email}`);
            return null;
        }

        console.log(`DEBUG: Validation successful for: ${email}`);
        const { passwordHash: _, ...result } = user;
        return result as { id: string; email: string; name: string };
    }

    /**
     * Register a new user
     */
    async register(dto: RegisterDto) {
        // Check if email exists
        const existing = await this.usersService.findByEmail(dto.email);
        if (existing) {
            throw new ConflictException('Email already registered');
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(dto.password, saltRounds);

        // Create user
        const user = await this.usersService.create({
            email: dto.email,
            name: dto.name,
            passwordHash,
        });

        // Generate tokens
        return this.generateTokens(user);
    }

    /**
     * Login user
     */
    async login(user: any) {
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.generateTokens(user);
    }

    /**
     * Generate JWT tokens
     */
    private generateTokens(user: { id: string; email: string; name: string }) {
        const payload = {
            sub: user.id,
            email: user.email,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    }

    /**
     * Get current user from token payload
     */
    async getProfile(userId: string) {
        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const { passwordHash: _, ...result } = user;
        return result;
    }
}
