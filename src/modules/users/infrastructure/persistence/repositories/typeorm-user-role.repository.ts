import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplicationTransactionContext } from '../../../../../common/application/transactions/application-transaction-context.interface';
import { resolveTransactionalRepository } from '../../../../../infrastructure/database/transactions/typeorm-transaction-repository.util';
import {
  SaveUserRoleRepositoryPayload,
  UserRoleRepository,
  UserRoleRepositoryRecord,
} from '../../../application/repositories/user-role.repository';
import { UserRoleEntity } from '../entities/user-role.entity';

@Injectable()
export class TypeOrmUserRoleRepository extends UserRoleRepository {
  constructor(
    @InjectRepository(UserRoleEntity)
    private readonly repository: Repository<UserRoleEntity>,
  ) {
    super();
  }

  async findByUserId(userId: string): Promise<UserRoleRepositoryRecord[]> {
    const entities = await this.repository.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });

    return entities.map((entity) => this.toRecord(entity));
  }

  async findByUserIdAndRoleId(
    userId: string,
    roleId: string,
  ): Promise<UserRoleRepositoryRecord | null> {
    const entity = await this.repository.findOne({
      where: { userId, roleId },
    });

    return entity ? this.toRecord(entity) : null;
  }

  async save(
    payload: SaveUserRoleRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<UserRoleRepositoryRecord> {
    const repository = this.resolveRepository(transactionContext);
    const entity = repository.create({
      id: payload.id,
      userId: payload.userId,
      roleId: payload.roleId,
    });

    const persisted = await repository.save(entity);

    return this.toRecord(persisted);
  }

  async remove(
    userId: string,
    roleId: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).delete({
      userId,
      roleId,
    });
  }

  private toRecord(entity: UserRoleEntity): UserRoleRepositoryRecord {
    return {
      id: entity.id,
      userId: entity.userId,
      roleId: entity.roleId,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private resolveRepository(
    transactionContext?: ApplicationTransactionContext,
  ): Repository<UserRoleEntity> {
    return resolveTransactionalRepository(
      this.repository,
      UserRoleEntity,
      transactionContext,
    );
  }
}
