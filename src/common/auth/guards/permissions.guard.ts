import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  PERMISSION_MATCH_MODE_KEY,
  PERMISSIONS_KEY,
} from '../constants/auth.constants';
import { PermissionMatchMode } from '../enums/permission-match-mode.enum';
import { RequestWithAuthenticatedUser } from '../interfaces/authenticated-user.interface';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (requiredPermissions.length === 0) {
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

    const matchMode =
      this.reflector.getAllAndOverride<PermissionMatchMode>(
        PERMISSION_MATCH_MODE_KEY,
        [context.getHandler(), context.getClass()],
      ) ?? PermissionMatchMode.All;
    const normalizedUserPermissions = new Set(
      user.permissions.map((permission) => permission.toLowerCase()),
    );
    const hasRequiredPermissions =
      matchMode === PermissionMatchMode.Any
        ? requiredPermissions.some((requiredPermission) =>
            normalizedUserPermissions.has(
              requiredPermission.toLowerCase(),
            ),
          )
        : requiredPermissions.every((requiredPermission) =>
            normalizedUserPermissions.has(
              requiredPermission.toLowerCase(),
            ),
          );

    if (!hasRequiredPermissions) {
      throw new ForbiddenException(
        'You do not have the required permission to access this resource.',
      );
    }

    return true;
  }
}
