export interface IssuedAccessToken {
  token: string;
  expiresAt: Date;
}

export interface IssuedRefreshToken {
  token: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface ParsedRefreshToken {
  tokenVersion: number;
}

export abstract class AuthTokenService {
  abstract issueAccessToken(
    userId: string,
    tokenVersion: number,
  ): Promise<IssuedAccessToken>;

  abstract issueRefreshToken(tokenVersion: number): IssuedRefreshToken;

  abstract hashRefreshToken(rawRefreshToken: string): string;

  abstract parseRefreshToken(rawRefreshToken: string): ParsedRefreshToken;
}

