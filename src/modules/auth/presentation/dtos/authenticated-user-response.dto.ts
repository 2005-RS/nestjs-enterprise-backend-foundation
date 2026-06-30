import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';

export class AuthenticatedUserResponseDto {
  id!: string;
  email!: string;
  status!: string;
  tokenVersion!: number;
  roles!: string[];
  permissions!: string[];

  static fromAuthenticatedUser(
    user: AuthenticatedUser,
  ): AuthenticatedUserResponseDto {
    return {
      id: user.id,
      email: user.email,
      status: user.status,
      tokenVersion: user.tokenVersion,
      roles: user.roles,
      permissions: user.permissions,
    };
  }
}

