import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import {
  AuthenticatedUser,
  RequestWithAuthenticatedUser,
} from '../interfaces/authenticated-user.interface';

export const CurrentUser = createParamDecorator(
  (
    property: keyof AuthenticatedUser | undefined,
    context: ExecutionContext,
  ): AuthenticatedUser | AuthenticatedUser[keyof AuthenticatedUser] | undefined => {
    const request =
      context.switchToHttp().getRequest<RequestWithAuthenticatedUser>();
    const currentUser = request.user;

    if (!property) {
      return currentUser;
    }

    return currentUser?.[property];
  },
);

