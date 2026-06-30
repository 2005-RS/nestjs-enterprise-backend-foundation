import { ApplicationTransactionContext } from './application-transaction-context.interface';

export abstract class ApplicationTransactionManager {
  abstract runInTransaction<TResult>(
    work: (
      transactionContext: ApplicationTransactionContext,
    ) => Promise<TResult>,
  ): Promise<TResult>;
}
