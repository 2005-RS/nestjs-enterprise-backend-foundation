import { AuthenticatedSession } from '../../application/services/authentication.service';
import { AuthenticatedUserResponseDto } from './authenticated-user-response.dto';

export class AuthSessionResponseDto {
  user!: AuthenticatedUserResponseDto;
  accessTokenExpiresAt!: string;
  refreshTokenExpiresAt!: string;

  static fromSession(session: AuthenticatedSession): AuthSessionResponseDto {
    return {
      user: AuthenticatedUserResponseDto.fromAuthenticatedUser(session.user),
      accessTokenExpiresAt: session.accessTokenExpiresAt.toISOString(),
      refreshTokenExpiresAt: session.refreshTokenExpiresAt.toISOString(),
    };
  }
}

