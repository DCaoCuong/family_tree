/**
 * Local Strategy
 * Validates email/password login
 */

import { Injectable, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
    constructor(
        @Inject(forwardRef(() => AuthService))
        private readonly authService: AuthService
    ) {
        super({
            usernameField: 'email',
            passwordField: 'password',
        });
    }

    async validate(email: string, password: string) {
        console.log(`DEBUG: LocalStrategy validating: ${email}`);
        const user = await this.authService.validateUser(email, password);

        if (!user) {
            console.warn(`DEBUG: LocalStrategy failed for: ${email}`);
            throw new UnauthorizedException('Invalid credentials');
        }

        console.log(`DEBUG: LocalStrategy success for: ${email}, ID: ${user.id}`);
        return user;
    }
}
