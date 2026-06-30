import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';

export abstract class AuthenticatedUserReader {
  abstract findByUserId(userId: string): Promise<AuthenticatedUser | null>;
}

