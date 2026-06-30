import { ActorRequestContext } from '../interfaces/actor-request-context.interface';

export abstract class RequestContextAccessor {
  abstract getCurrent(): ActorRequestContext | null;
}
