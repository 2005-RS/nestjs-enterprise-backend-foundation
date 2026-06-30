export abstract class PasswordHashingService {
  abstract hash(plainText: string): Promise<string>;

  abstract verify(plainText: string, passwordHash: string): Promise<boolean>;
}

