import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';
import { UserRepository } from '../repositories/user.repository';

export interface CurrentUserProfile {
  id: string;
  email: string;
  status: string;
  tokenVersion: number;
  roles: string[];
  permissions: string[];
}

@Injectable()
export class CurrentUserProfileService {
  constructor(private readonly userRepository: UserRepository) {}

  async getProfile(
    authenticatedUser: AuthenticatedUser,
  ): Promise<CurrentUserProfile> {
    const user = await this.userRepository.findById(authenticatedUser.id);

    if (!user) {
      throw new NotFoundException('Authenticated user could not be found.');
    }

    return {
      id: user.id,
      email: user.email,
      status: user.status,
      tokenVersion: user.tokenVersion,
      roles: authenticatedUser.roles,
      permissions: authenticatedUser.permissions,
    };
  }
}

