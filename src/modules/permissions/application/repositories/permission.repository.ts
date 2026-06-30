import { ApplicationTransactionContext } from '../../../../common/application/transactions/application-transaction-context.interface';

export interface PermissionRepositoryRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface FindPermissionRepositoryOptions {
  withDeleted?: boolean;
}

export interface SavePermissionRepositoryPayload {
  id?: string;
  code: string;
  name: string;
  description?: string | null;
}

export abstract class PermissionRepository {
  abstract findById(
    id: string,
    options?: FindPermissionRepositoryOptions,
  ): Promise<PermissionRepositoryRecord | null>;

  abstract findByCode(
    code: string,
    options?: FindPermissionRepositoryOptions,
  ): Promise<PermissionRepositoryRecord | null>;

  abstract findManyByIds(ids: string[]): Promise<PermissionRepositoryRecord[]>;

  abstract save(
    payload: SavePermissionRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<PermissionRepositoryRecord>;

  abstract softDelete(
    id: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;
}
