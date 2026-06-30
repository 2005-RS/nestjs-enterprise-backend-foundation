import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplicationTransactionContext } from '../../../../../common/application/transactions/application-transaction-context.interface';
import {
  SortDirection,
} from '../../../../../common/application/contracts/sorting.contract';
import { resolveTransactionalRepository } from '../../../../../infrastructure/database/transactions/typeorm-transaction-repository.util';
import {
  CountUsersRepositoryOptions,
  FindUserRepositoryOptions,
  ListUsersRepositoryFilters,
  ListUsersRepositoryOptions,
  SaveUserRepositoryPayload,
  UpdateUserAccessStateRepositoryPayload,
  UserRepository,
  UserRepositoryRecord,
} from '../../../application/repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { UserStatus } from '../../../domain/enums/user-status.enum';

@Injectable()
export class TypeOrmUserRepository extends UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {
    super();
  }

  async findById(
    id: string,
    options: FindUserRepositoryOptions = {},
  ): Promise<UserRepositoryRecord | null> {
    const queryBuilder = this.repository.createQueryBuilder('user');

    if (options.includePasswordHash) {
      queryBuilder.addSelect('user.passwordHash');
    }

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    const entity = await queryBuilder.where('user.id = :id', { id }).getOne();

    return entity ? this.toRecord(entity, options.includePasswordHash) : null;
  }

  async findByEmail(
    email: string,
    options: FindUserRepositoryOptions = {},
  ): Promise<UserRepositoryRecord | null> {
    const queryBuilder = this.repository.createQueryBuilder('user');

    if (options.includePasswordHash) {
      queryBuilder.addSelect('user.passwordHash');
    }

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    const entity = await queryBuilder
      .where('user.email = :email', { email })
      .getOne();

    return entity ? this.toRecord(entity, options.includePasswordHash) : null;
  }

  async list(
    options: ListUsersRepositoryOptions,
  ): Promise<UserRepositoryRecord[]> {
    const queryBuilder = this.repository.createQueryBuilder('user');

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    this.applyListFilters(queryBuilder, options.filters);

    const sortDirection = options.sort?.direction ?? SortDirection.Desc;
    const sortField = options.sort?.field ?? 'createdAt';
    const sortColumn =
      sortField === 'email'
        ? 'user.email'
        : sortField === 'status'
          ? 'user.status'
          : 'user.createdAt';
    const entities = await queryBuilder
      .orderBy(
        sortColumn,
        sortDirection === SortDirection.Asc ? 'ASC' : 'DESC',
      )
      .addOrderBy('user.createdAt', 'DESC')
      .addOrderBy('user.id', 'DESC')
      .skip(options.offset)
      .take(options.limit)
      .getMany();

    return entities.map((entity) => this.toRecord(entity));
  }

  async count(options?: CountUsersRepositoryOptions): Promise<number> {
    const queryBuilder = this.repository.createQueryBuilder('user');

    if (options?.withDeleted) {
      queryBuilder.withDeleted();
    }

    this.applyListFilters(queryBuilder, options?.filters);

    return queryBuilder.getCount();
  }

  async save(
    payload: SaveUserRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<UserRepositoryRecord> {
    const repository = this.resolveRepository(transactionContext);
    const entity = repository.create({
      id: payload.id,
      email: payload.email,
      passwordHash: payload.passwordHash,
      status: payload.status,
      tokenVersion: payload.tokenVersion,
    });

    const persisted = await repository.save(entity);

    return this.toRecord(persisted, true);
  }

  async updateStatus(
    userId: string,
    status: UserStatus,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).update(
      { id: userId },
      { status },
    );
  }

  async updateAccessState(
    userId: string,
    payload: UpdateUserAccessStateRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).update(
      { id: userId },
      {
        status: payload.status,
        tokenVersion: payload.tokenVersion,
      },
    );
  }

  async updateTokenVersion(
    userId: string,
    tokenVersion: number,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).update(
      { id: userId },
      { tokenVersion },
    );
  }

  async softDelete(
    userId: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).softDelete(userId);
  }

  private toRecord(
    entity: UserEntity,
    includePasswordHash = false,
  ): UserRepositoryRecord {
    return {
      id: entity.id,
      email: entity.email,
      passwordHash: includePasswordHash ? entity.passwordHash : undefined,
      status: entity.status,
      tokenVersion: entity.tokenVersion,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  private applyListFilters(
    queryBuilder: ReturnType<Repository<UserEntity>['createQueryBuilder']>,
    filters?: ListUsersRepositoryFilters,
  ): void {
    if (!filters) {
      return;
    }

    if (filters.status) {
      queryBuilder.andWhere('user.status = :status', {
        status: filters.status,
      });
    }

    if (filters.email) {
      queryBuilder.andWhere('user.email LIKE :email', {
        email: `%${filters.email}%`,
      });
    }
  }

  private resolveRepository(
    transactionContext?: ApplicationTransactionContext,
  ): Repository<UserEntity> {
    return resolveTransactionalRepository(
      this.repository,
      UserEntity,
      transactionContext,
    );
  }
}
