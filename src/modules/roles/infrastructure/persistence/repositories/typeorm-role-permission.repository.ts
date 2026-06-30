import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplicationTransactionContext } from '../../../../../common/application/transactions/application-transaction-context.interface';
import { resolveTransactionalRepository } from '../../../../../infrastructure/database/transactions/typeorm-transaction-repository.util';
import {
  RolePermissionRepository,
  RolePermissionRepositoryRecord,
  SaveRolePermissionRepositoryPayload,
} from '../../../application/repositories/role-permission.repository';
import { RolePermissionEntity } from '../entities/role-permission.entity';

@Injectable()
export class TypeOrmRolePermissionRepository extends RolePermissionRepository {
  constructor(
    @InjectRepository(RolePermissionEntity)
    private readonly repository: Repository<RolePermissionEntity>,
  ) {
    super();
  }

  async findByRoleId(
    roleId: string,
  ): Promise<RolePermissionRepositoryRecord[]> {
    const entities = await this.repository.find({
      where: { roleId },
      order: { createdAt: 'ASC' },
    });

    return entities.map((entity) => this.toRecord(entity));
  }

  async findByRoleIdAndPermissionId(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermissionRepositoryRecord | null> {
    const entity = await this.repository.findOne({
      where: { roleId, permissionId },
    });

    return entity ? this.toRecord(entity) : null;
  }

  async save(
    payload: SaveRolePermissionRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<RolePermissionRepositoryRecord> {
    const repository = this.resolveRepository(transactionContext);
    const entity = repository.create({
      id: payload.id,
      roleId: payload.roleId,
      permissionId: payload.permissionId,
    });

    const persisted = await repository.save(entity);

    return this.toRecord(persisted);
  }

  async remove(
    roleId: string,
    permissionId: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).delete({
      roleId,
      permissionId,
    });
  }

  private toRecord(
    entity: RolePermissionEntity,
  ): RolePermissionRepositoryRecord {
    return {
      id: entity.id,
      roleId: entity.roleId,
      permissionId: entity.permissionId,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private resolveRepository(
    transactionContext?: ApplicationTransactionContext,
  ): Repository<RolePermissionEntity> {
    return resolveTransactionalRepository(
      this.repository,
      RolePermissionEntity,
      transactionContext,
    );
  }
}
