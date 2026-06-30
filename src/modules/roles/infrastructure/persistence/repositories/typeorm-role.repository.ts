import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ApplicationTransactionContext } from '../../../../../common/application/transactions/application-transaction-context.interface';
import { resolveTransactionalRepository } from '../../../../../infrastructure/database/transactions/typeorm-transaction-repository.util';
import {
  FindRoleRepositoryOptions,
  RoleRepository,
  RoleRepositoryRecord,
  SaveRoleRepositoryPayload,
} from '../../../application/repositories/role.repository';
import { RoleEntity } from '../entities/role.entity';

@Injectable()
export class TypeOrmRoleRepository extends RoleRepository {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly repository: Repository<RoleEntity>,
  ) {
    super();
  }

  async findById(
    id: string,
    options: FindRoleRepositoryOptions = {},
  ): Promise<RoleRepositoryRecord | null> {
    const queryBuilder = this.repository.createQueryBuilder('role');

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    const entity = await queryBuilder.where('role.id = :id', { id }).getOne();

    return entity ? this.toRecord(entity) : null;
  }

  async findByCode(
    code: string,
    options: FindRoleRepositoryOptions = {},
  ): Promise<RoleRepositoryRecord | null> {
    const queryBuilder = this.repository.createQueryBuilder('role');

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    const entity = await queryBuilder
      .where('role.code = :code', { code })
      .getOne();

    return entity ? this.toRecord(entity) : null;
  }

  async findManyByIds(ids: string[]): Promise<RoleRepositoryRecord[]> {
    if (ids.length === 0) {
      return [];
    }

    const entities = await this.repository.find({
      where: {
        id: In(ids),
      },
      order: {
        name: 'ASC',
        id: 'ASC',
      },
    });

    return entities.map((entity) => this.toRecord(entity));
  }

  async save(
    payload: SaveRoleRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<RoleRepositoryRecord> {
    const repository = this.resolveRepository(transactionContext);
    const entity = repository.create({
      id: payload.id,
      code: payload.code,
      name: payload.name,
      description: payload.description ?? null,
    });

    const persisted = await repository.save(entity);

    return this.toRecord(persisted);
  }

  async softDelete(
    id: string,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<void> {
    await this.resolveRepository(transactionContext).softDelete(id);
  }

  private toRecord(entity: RoleEntity): RoleRepositoryRecord {
    return {
      id: entity.id,
      code: entity.code,
      name: entity.name,
      description: entity.description,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  private resolveRepository(
    transactionContext?: ApplicationTransactionContext,
  ): Repository<RoleEntity> {
    return resolveTransactionalRepository(
      this.repository,
      RoleEntity,
      transactionContext,
    );
  }
}
