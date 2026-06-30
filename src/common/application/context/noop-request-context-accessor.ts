import { Injectable } from '@nestjs/common';
import { ActorRequestContext } from '../interfaces/actor-request-context.interface';
import { RequestContextAccessor } from './request-context-accessor';

@Injectable()
export class NoopRequestContextAccessor extends RequestContextAccessor {
  getCurrent(): ActorRequestContext | null {
    return null;
  }
}
