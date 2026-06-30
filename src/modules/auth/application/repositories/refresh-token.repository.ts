import { ApplicationTransactionContext } from '../../../../common/application/transactions/application-transaction-context.interface';

export interface RefreshTokenRepositoryRecord {
  id: string;
  userId: string;
  familyId: string;
  expiresAt: Date;
  lastUsedAt: Date | null;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
  issuedIp: string | null;
  issuedUserAgent: string | null;
  revokedIp: string | null;
  revokedUserAgent: string | null;
  revokedReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRefreshTokenRepositoryPayload {
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
  issuedIp?: string | null;
  issuedUserAgent?: string | null;
}

export interface RotateRefreshTokenRepositoryPayload {
  currentTokenId: string;
  revokedAt: Date;
  lastUsedAt: Date;
  revokedIp?: string | null;
  revokedUserAgent?: string | null;
  revokedReason: string;
  nextToken: CreateRefreshTokenRepositoryPayload;
}

export interface RevokeRefreshTokenRepositoryPayload {
  tokenId: string;
  revokedAt: Date;
  revokedIp?: string | null;
  revokedUserAgent?: string | null;
  revokedReason: string;
}

export interface RevokeRefreshTokenFamilyRepositoryPayload {
  familyId: string;
  revokedAt: Date;
  revokedIp?: string | null;
  revokedUserAgent?: string | null;
  revokedReason: string;
}

export interface RevokeRefreshTokenFamilyAndIncrementVersionPayload
  extends RevokeRefreshTokenFamilyRepositoryPayload {
  userId: string;
  nextTokenVersion: number;
}

export interface RevokeActiveRefreshTokensByUserIdRepositoryPayload {
  userId: string;
  revokedAt: Date;
  revokedIp?: string | null;
  revokedUserAgent?: string | null;
  revokedReason: string;
}

export abstract class RefreshTokenRepository {
  abstract findByTokenHash(
    tokenHash: string,
  ): Promise<RefreshTokenRepositoryRecord | null>;

  abstract create(
    payload: CreateRefreshTokenRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<RefreshTokenRepositoryRecord>;

  abstract rotate(
    payload: RotateRefreshTokenRepositoryPayload,
  ): Promise<RefreshTokenRepositoryRecord>;

  abstract revoke(
    payload: RevokeRefreshTokenRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;

  abstract revokeFamily(
    payload: RevokeRefreshTokenFamilyRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;

  abstract revokeActiveByUserId(
    payload: RevokeActiveRefreshTokensByUserIdRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;

  abstract revokeFamilyAndIncrementTokenVersion(
    payload: RevokeRefreshTokenFamilyAndIncrementVersionPayload,
  ): Promise<void>;
}
