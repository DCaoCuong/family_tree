/**
 * Auth Service
 * Handles user authentication logic
 */

import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) { }

    /**
     * Validate user credentials
     */
    async validateUser(email: string, password: string): Promise<{ id: string; email: string; name: string } | null> {
        const user = await this.usersService.findByEmail(email);

        if (!user) {
            return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);

        if (!isValid) {
            return null;
        }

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
    async login(dto: LoginDto) {
        const user = await this.validateUser(dto.email, dto.password);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.generateTokens(user);
    }

    /**
     * Generate JWT tokens
     */
    private generateTokens(user: { id: string; email: string }) {
        const payload = {
            sub: user.id,
            email: user.email,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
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
