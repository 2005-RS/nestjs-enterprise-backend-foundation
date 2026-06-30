import { ApplicationTransactionContext } from '../../../../common/application/transactions/application-transaction-context.interface';

export interface RoleRepositoryRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface FindRoleRepositoryOptions {
  withDeleted?: boolean;
}

export interface SaveRoleRepositoryPayload {
  id?: string;
  code: string;
  name: string;
  description?: string | null;
}

export abstract class RoleRepository {
  abstract findById(
    id: string,
    options?: FindRoleRepositoryOptions,
  ): Promise<RoleRepositoryRecord | null>;

  abstract findByCode(
    code: string,
    options?: FindRoleRepositoryOptions,
  ): Promise<RoleRepositoryRecord | null>;

  abstract findManyByIds(ids: string[]): Promise<RoleRepositoryRecord[]>;

  abstract save(
    payload: SaveRoleRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<RoleRepositoryRecord>;

  abstract softDelete(
    id: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;
}
