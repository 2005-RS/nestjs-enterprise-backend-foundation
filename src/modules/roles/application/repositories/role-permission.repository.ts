import { ApplicationTransactionContext } from '../../../../common/application/transactions/application-transaction-context.interface';

export interface RolePermissionRepositoryRecord {
  id: string;
  roleId: string;
  permissionId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SaveRolePermissionRepositoryPayload {
  id?: string;
  roleId: string;
  permissionId: string;
}

export abstract class RolePermissionRepository {
  abstract findByRoleId(
    roleId: string,
  ): Promise<RolePermissionRepositoryRecord[]>;

  abstract findByRoleIdAndPermissionId(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermissionRepositoryRecord | null>;

  abstract save(
    payload: SaveRolePermissionRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<RolePermissionRepositoryRecord>;

  abstract remove(
    roleId: string,
    permissionId: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void>;
}
