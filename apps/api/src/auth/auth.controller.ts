/**
 * Auth Controller
 * API endpoints for authentication
 */

import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    /**
     * POST /api/auth/register
     * Register a new user
     */
    @Post('register')
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    /**
     * POST /api/auth/login
     * Login with email and password
     */
    @UseGuards(LocalAuthGuard)
    @Post('login')
    async login(@Body() dto: LoginDto, @Request() req: any) {
        return this.authService.login(dto);
    }

    /**
     * GET /api/auth/me
     * Get current user profile
     */
    @UseGuards(JwtAuthGuard)
    @Get('me')
    async getProfile(@Request() req: any) {
        return this.authService.getProfile(req.user.sub);
    }
}
