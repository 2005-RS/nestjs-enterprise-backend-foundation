import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../constants/auth.constants';
import { RequestWithAuthenticatedUser } from '../interfaces/authenticated-user.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (requiredRoles.length === 0) {
      return true;
    }

    const request =
      context.switchToHttp().getRequest<RequestWithAuthenticatedUser>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException(
        'Authentication is required to access this resource.',
      );
    }

    const normalizedUserRoles = new Set(
      user.roles.map((role) => role.toLowerCase()),
    );
    const hasRequiredRole = requiredRoles.some((requiredRole) =>
      normalizedUserRoles.has(requiredRole.toLowerCase()),
    );

    if (!hasRequiredRole) {
      throw new ForbiddenException(
        'You do not have the required role to access this resource.',
      );
    }

    return true;
  }
}
