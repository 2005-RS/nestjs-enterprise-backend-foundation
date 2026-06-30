import { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  email: string;
  status: string;
  tokenVersion: number;
  roles: string[];
  permissions: string[];
}

export interface RequestWithAuthenticatedUser extends Request {
  user: AuthenticatedUser;
}

