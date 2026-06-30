import { CurrentUserProfile } from '../../application/services/current-user-profile.service';

export class CurrentUserResponseDto {
  id!: string;
  email!: string;
  status!: string;
  tokenVersion!: number;
  roles!: string[];
  permissions!: string[];

  static fromProfile(profile: CurrentUserProfile): CurrentUserResponseDto {
    return {
      id: profile.id,
      email: profile.email,
      status: profile.status,
      tokenVersion: profile.tokenVersion,
      roles: profile.roles,
      permissions: profile.permissions,
    };
  }
}

