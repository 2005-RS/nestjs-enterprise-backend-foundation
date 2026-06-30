import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

@Injectable()
export class AuthGuard extends PassportAuthGuard('jwt') {
  override getAuthenticateOptions(context: ExecutionContext) {
    return {
      session: false,
    };
  }

  override handleRequest<TUser = AuthenticatedUser>(
    error: unknown,
    user: TUser | undefined,
  ): TUser {
    if (error instanceof Error) {
      throw error;
    }

    if (!user) {
      throw new UnauthorizedException(
        'Authentication is required to access this resource.',
      );
    }

    return user;
  }
}
