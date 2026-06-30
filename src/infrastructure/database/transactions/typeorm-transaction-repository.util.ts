import {
  EntityManager,
  EntityTarget,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import { ApplicationTransactionContext } from '../../../common/application/transactions/application-transaction-context.interface';
import { TypeOrmApplicationTransactionContext } from './typeorm-application-transaction-context.interface';

function isTypeOrmApplicationTransactionContext(
  transactionContext?: ApplicationTransactionContext,
): transactionContext is TypeOrmApplicationTransactionContext {
  return Boolean(
    transactionContext &&
      typeof transactionContext.transactionId === 'string' &&
      'entityManager' in transactionContext,
  );
}

export function resolveTransactionalRepository<
  TEntity extends ObjectLiteral,
>(
  fallbackRepository: Repository<TEntity>,
  entityTarget: EntityTarget<TEntity>,
  transactionContext?: ApplicationTransactionContext,
): Repository<TEntity> {
  if (!isTypeOrmApplicationTransactionContext(transactionContext)) {
    return fallbackRepository;
  }

  return transactionContext.entityManager.getRepository<TEntity>(
    entityTarget,
  );
}

export function resolveTransactionalManager(
  transactionContext?: ApplicationTransactionContext,
): EntityManager | null {
  if (!isTypeOrmApplicationTransactionContext(transactionContext)) {
    return null;
  }

  return transactionContext.entityManager;
}
