import { ActorRequestContext } from '../interfaces/actor-request-context.interface';

export interface ApplicationEvent<TType extends string = string> {
  type: TType;
  occurredAt: Date;
}

export interface ContextualApplicationEvent<
  TType extends string = string,
> extends ApplicationEvent<TType> {
  context: ActorRequestContext;
}
