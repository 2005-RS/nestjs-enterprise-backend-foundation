import { DeleteDateColumn } from 'typeorm';
import { BasePersistenceEntity } from './base-persistence.entity';

export abstract class SoftDeletablePersistenceEntity extends BasePersistenceEntity {
  @DeleteDateColumn({
    name: 'deleted_at',
    type: 'timestamp',
    precision: 0,
    nullable: true,
  })
  deletedAt!: Date | null;
}
