import { ApplicationTransactionContext } from '../../../../common/application/transactions/application-transaction-context.interface';

export interface UserRoleRepositoryRecord {
  id: string;
  userId: string;
  roleId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SaveUserRoleRepositoryPayload {
  id?: string;
  userId: string;
  roleId: string;
}

export abstract class UserRoleRepository {
  abstract findByUserId(userId: string): Promise<UserRoleRepositoryRecord[]>;

  abstract findByUserIdAndRoleId(
    userId: string,
    roleId: string,
  ): Promise<UserRoleRepositoryRecord | null>;

  abstract save(
    payload: SaveUserRoleRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<UserRoleRepositoryRecord>;

  abstract remove(
    userId: string,
    roleId: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;
}
