/**
 * Roles Guard
 * RBAC permission checking
 */

import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Role hierarchy (higher index = more permissions)
const ROLE_HIERARCHY = ['GUEST', 'MEMBER', 'EDITOR', 'ADMIN', 'OWNER'];

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()]
        );

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const membership = request.tenantMembership;

        if (!membership) {
            throw new ForbiddenException('Not a tenant member');
        }

        const userRole = membership.role;
        const userRoleIndex = ROLE_HIERARCHY.indexOf(userRole);

        // Check if user has any of the required roles
        const hasRole = requiredRoles.some((role) => {
            const requiredRoleIndex = ROLE_HIERARCHY.indexOf(role);
            // User role must be >= required role in hierarchy
            return userRoleIndex >= requiredRoleIndex;
        });

        if (!hasRole) {
            throw new ForbiddenException('Insufficient permissions');
        }

        return true;
    }
}
