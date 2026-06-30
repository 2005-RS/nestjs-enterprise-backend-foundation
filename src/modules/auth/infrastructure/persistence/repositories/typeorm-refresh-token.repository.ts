import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { ApplicationTransactionContext } from '../../../../../common/application/transactions/application-transaction-context.interface';
import { resolveTransactionalRepository } from '../../../../../infrastructure/database/transactions/typeorm-transaction-repository.util';
import { UserEntity } from '../../../../../modules/users/infrastructure/persistence/entities/user.entity';
import {
  CreateRefreshTokenRepositoryPayload,
  RefreshTokenRepository,
  RefreshTokenRepositoryRecord,
  RevokeActiveRefreshTokensByUserIdRepositoryPayload,
  RevokeRefreshTokenFamilyAndIncrementVersionPayload,
  RevokeRefreshTokenFamilyRepositoryPayload,
  RevokeRefreshTokenRepositoryPayload,
  RotateRefreshTokenRepositoryPayload,
} from '../../../application/repositories/refresh-token.repository';
import { RefreshTokenEntity } from '../entities/refresh-token.entity';

@Injectable()
export class TypeOrmRefreshTokenRepository extends RefreshTokenRepository {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly repository: Repository<RefreshTokenEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async findByTokenHash(
    tokenHash: string,
  ): Promise<RefreshTokenRepositoryRecord | null> {
    const entity = await this.repository.findOne({
      where: { tokenHash },
    });

    return entity ? this.toRecord(entity) : null;
  }

  async create(
    payload: CreateRefreshTokenRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<RefreshTokenRepositoryRecord> {
    const repository = this.resolveRepository(transactionContext);
    const entity = repository.create({
      userId: payload.userId,
      familyId: payload.familyId,
      tokenHash: payload.tokenHash,
      expiresAt: payload.expiresAt,
      issuedIp: payload.issuedIp ?? null,
      issuedUserAgent: payload.issuedUserAgent ?? null,
      lastUsedAt: null,
      revokedAt: null,
      replacedByTokenId: null,
      revokedIp: null,
      revokedUserAgent: null,
      revokedReason: null,
    });

    const persisted = await repository.save(entity);

    return this.toRecord(persisted);
  }

  async rotate(
    payload: RotateRefreshTokenRepositoryPayload,
  ): Promise<RefreshTokenRepositoryRecord> {
    return this.dataSource.transaction(async (manager) => {
      const refreshTokenRepository = manager.getRepository(RefreshTokenEntity);
      const currentToken = await refreshTokenRepository.findOneByOrFail({
        id: payload.currentTokenId,
      });
      const nextToken = refreshTokenRepository.create({
        userId: payload.nextToken.userId,
        familyId: payload.nextToken.familyId,
        tokenHash: payload.nextToken.tokenHash,
        expiresAt: payload.nextToken.expiresAt,
        issuedIp: payload.nextToken.issuedIp ?? null,
        issuedUserAgent: payload.nextToken.issuedUserAgent ?? null,
        lastUsedAt: null,
        revokedAt: null,
        replacedByTokenId: null,
        revokedIp: null,
        revokedUserAgent: null,
        revokedReason: null,
      });

      const persistedNextToken = await refreshTokenRepository.save(nextToken);

      currentToken.revokedAt = payload.revokedAt;
      currentToken.lastUsedAt = payload.lastUsedAt;
      currentToken.revokedIp = payload.revokedIp ?? null;
      currentToken.revokedUserAgent = payload.revokedUserAgent ?? null;
      currentToken.revokedReason = payload.revokedReason;
      currentToken.replacedByTokenId = persistedNextToken.id;

      await refreshTokenRepository.save(currentToken);

      return this.toRecord(persistedNextToken);
    });
  }

  async revoke(
    payload: RevokeRefreshTokenRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).update(
      {
        id: payload.tokenId,
      },
      {
        revokedAt: payload.revokedAt,
        revokedIp: payload.revokedIp ?? null,
        revokedUserAgent: payload.revokedUserAgent ?? null,
        revokedReason: payload.revokedReason,
      },
    );
  }

  async revokeFamily(
    payload: RevokeRefreshTokenFamilyRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).update(
      {
        familyId: payload.familyId,
        revokedAt: IsNull(),
      },
      {
        revokedAt: payload.revokedAt,
        revokedIp: payload.revokedIp ?? null,
        revokedUserAgent: payload.revokedUserAgent ?? null,
        revokedReason: payload.revokedReason,
      },
    );
  }

  async revokeActiveByUserId(
    payload: RevokeActiveRefreshTokensByUserIdRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).update(
      {
        userId: payload.userId,
        revokedAt: IsNull(),
      },
      {
        revokedAt: payload.revokedAt,
        revokedIp: payload.revokedIp ?? null,
        revokedUserAgent: payload.revokedUserAgent ?? null,
        revokedReason: payload.revokedReason,
      },
    );
  }

  async revokeFamilyAndIncrementTokenVersion(
    payload: RevokeRefreshTokenFamilyAndIncrementVersionPayload,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const refreshTokenRepository = manager.getRepository(RefreshTokenEntity);
      const userRepository = manager.getRepository(UserEntity);

      await refreshTokenRepository.update(
        {
          familyId: payload.familyId,
          revokedAt: IsNull(),
        },
        {
          revokedAt: payload.revokedAt,
          revokedIp: payload.revokedIp ?? null,
          revokedUserAgent: payload.revokedUserAgent ?? null,
          revokedReason: payload.revokedReason,
        },
      );

      await userRepository.update(
        {
          id: payload.userId,
        },
        {
          tokenVersion: payload.nextTokenVersion,
        },
      );
    });
  }

  private toRecord(
    entity: RefreshTokenEntity,
  ): RefreshTokenRepositoryRecord {
    return {
      id: entity.id,
      userId: entity.userId,
      familyId: entity.familyId,
      expiresAt: entity.expiresAt,
      lastUsedAt: entity.lastUsedAt,
      revokedAt: entity.revokedAt,
      replacedByTokenId: entity.replacedByTokenId,
      issuedIp: entity.issuedIp,
      issuedUserAgent: entity.issuedUserAgent,
      revokedIp: entity.revokedIp,
      revokedUserAgent: entity.revokedUserAgent,
      revokedReason: entity.revokedReason,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private resolveRepository(
    transactionContext?: ApplicationTransactionContext,
  ): Repository<RefreshTokenEntity> {
    return resolveTransactionalRepository(
      this.repository,
      RefreshTokenEntity,
      transactionContext,
    );
  }
}
