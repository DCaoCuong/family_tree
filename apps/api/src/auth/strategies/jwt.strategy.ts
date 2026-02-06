/**
 * JWT Strategy
 * Validates JWT tokens in Authorization header
 */

import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
    sub: string; // userId
    email: string;
    tenantId?: string;
    role?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(@Inject(ConfigService) configService: ConfigService) {
        const secret = configService.get<string>('JWT_SECRET');

        if (!secret) {
            console.error('DEBUG: ConfigService found but JWT_SECRET is missing!');
            throw new Error('JWT_SECRET is not defined');
        }

        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: secret,
        });
    }

    async validate(payload: JwtPayload) {
        if (!payload.sub) {
            throw new UnauthorizedException('Invalid token');
        }

        return {
            sub: payload.sub,
            email: payload.email,
            tenantId: payload.tenantId,
            role: payload.role,
        };
    }
}
