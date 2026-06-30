import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ApplicationTransactionContext } from '../../../../../common/application/transactions/application-transaction-context.interface';
import { resolveTransactionalRepository } from '../../../../../infrastructure/database/transactions/typeorm-transaction-repository.util';
import {
  FindPermissionRepositoryOptions,
  PermissionRepository,
  PermissionRepositoryRecord,
  SavePermissionRepositoryPayload,
} from '../../../application/repositories/permission.repository';
import { PermissionEntity } from '../entities/permission.entity';

@Injectable()
export class TypeOrmPermissionRepository extends PermissionRepository {
  constructor(
    @InjectRepository(PermissionEntity)
    private readonly repository: Repository<PermissionEntity>,
  ) {
    super();
  }

  async findById(
    id: string,
    options: FindPermissionRepositoryOptions = {},
  ): Promise<PermissionRepositoryRecord | null> {
    const queryBuilder = this.repository.createQueryBuilder('permission');

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    const entity = await queryBuilder
      .where('permission.id = :id', { id })
      .getOne();

    return entity ? this.toRecord(entity) : null;
  }

  async findByCode(
    code: string,
    options: FindPermissionRepositoryOptions = {},
  ): Promise<PermissionRepositoryRecord | null> {
    const queryBuilder = this.repository.createQueryBuilder('permission');

    if (options.withDeleted) {
      queryBuilder.withDeleted();
    }

    const entity = await queryBuilder
      .where('permission.code = :code', { code })
      .getOne();

    return entity ? this.toRecord(entity) : null;
  }

  async findManyByIds(ids: string[]): Promise<PermissionRepositoryRecord[]> {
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
    payload: SavePermissionRepositoryPayload,
    transactionContext?: ApplicationTransactionContext,
  ): Promise<PermissionRepositoryRecord> {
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

  private toRecord(entity: PermissionEntity): PermissionRepositoryRecord {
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
  ): Repository<PermissionEntity> {
    return resolveTransactionalRepository(
      this.repository,
      PermissionEntity,
      transactionContext,
    );
  }
}
