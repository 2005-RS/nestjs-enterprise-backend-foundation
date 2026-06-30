import { Request } from 'express';
import { ActorRequestContext } from '../../application/interfaces/actor-request-context.interface';
import { AuthenticatedUser } from '../../auth/interfaces/authenticated-user.interface';
import {
  readCorrelationId,
  readIpAddress,
  readRequestId,
  readUserAgent,
} from '../../observability/utils/request-metadata.util';

export function createActorRequestContext(
  request: Request,
  currentUser: AuthenticatedUser,
): ActorRequestContext {
  return {
    actorUserId: currentUser.id,
    requestId: readRequestId(request),
    correlationId: readCorrelationId(request),
    ip: readIpAddress(request),
    userAgent: readUserAgent(request),
  };
}
