import { ApplicationTransactionContext } from '../../src/common/application/transactions/application-transaction-context.interface';
import { ApplicationTransactionManager } from '../../src/common/application/transactions/application-transaction-manager';

export class FakeApplicationTransactionManager extends ApplicationTransactionManager {
  calls = 0;
  lastTransactionContext: ApplicationTransactionContext | null = null;

  async runInTransaction<TResult>(
    work: (
      transactionContext: ApplicationTransactionContext,
    ) => Promise<TResult>,
  ): Promise<TResult> {
    this.calls += 1;
    this.lastTransactionContext = {
      transactionId: `tx-${this.calls}`,
    };

    return work(this.lastTransactionContext);
  }
}
