import { SortRule } from '../../../../common/application/contracts/sorting.contract';
import { ApplicationTransactionContext } from '../../../../common/application/transactions/application-transaction-context.interface';
import { UserStatus } from '../../domain/enums/user-status.enum';

export interface UserRepositoryRecord {
  id: string;
  email: string;
  passwordHash?: string;
  status: UserStatus;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface FindUserRepositoryOptions {
  includePasswordHash?: boolean;
  withDeleted?: boolean;
}

export interface ListUsersRepositoryOptions {
  limit: number;
  offset: number;
  withDeleted?: boolean;
  filters?: ListUsersRepositoryFilters;
  sort?: SortRule<UserListSortField>;
}

export type UserListSortField = 'createdAt' | 'email' | 'status';

export interface ListUsersRepositoryFilters {
  status?: UserStatus;
  email?: string;
}

export interface CountUsersRepositoryOptions {
  withDeleted?: boolean;
  filters?: ListUsersRepositoryFilters;
}

export interface SaveUserRepositoryPayload {
  id?: string;
  email: string;
  passwordHash: string;
  status?: UserStatus;
  tokenVersion?: number;
}

export interface UpdateUserAccessStateRepositoryPayload {
  status: UserStatus;
  tokenVersion: number;
}

export abstract class UserRepository {
  abstract findById(
    id: string,
    options?: FindUserRepositoryOptions,
  ): Promise<UserRepositoryRecord | null>;

  abstract findByEmail(
    email: string,
    options?: FindUserRepositoryOptions,
  ): Promise<UserRepositoryRecord | null>;

  abstract list(
    options: ListUsersRepositoryOptions,
  ): Promise<UserRepositoryRecord[]>;

  abstract count(options?: { withDeleted?: boolean }): Promise<number>;
  abstract count(
    options?: CountUsersRepositoryOptions,
  ): Promise<number>;

  abstract save(
    payload: SaveUserRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<UserRepositoryRecord>;

  abstract updateStatus(
    userId: string,
    status: UserStatus,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;

  abstract updateAccessState(
    userId: string,
    payload: UpdateUserAccessStateRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;

  abstract updateTokenVersion(
    userId: string,
    tokenVersion: number,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;

  abstract softDelete(
    userId: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;
}
