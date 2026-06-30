import { EntityManager } from 'typeorm';
import { ApplicationTransactionContext } from '../../../common/application/transactions/application-transaction-context.interface';

export interface TypeOrmApplicationTransactionContext
  extends ApplicationTransactionContext {
  entityManager: EntityManager;
}
