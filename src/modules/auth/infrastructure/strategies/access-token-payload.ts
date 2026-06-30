import { plainToInstance, Type } from 'class-transformer';
import { IsIn, IsInt, IsUUID, Min, validateSync } from 'class-validator';
import { UnauthorizedException } from '@nestjs/common';

class AccessTokenPayloadSchema {
  @IsUUID('4')
  sub!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  tv!: number;

  @IsIn(['access'])
  type!: 'access';
}

export interface AccessTokenPayload {
  sub: string;
  tv: number;
  type: 'access';
}

export function validateAccessTokenPayload(
  payload: unknown,
): AccessTokenPayload {
  const validatedPayload = plainToInstance(AccessTokenPayloadSchema, payload, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedPayload, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    throw new UnauthorizedException('Invalid access token payload.');
  }

  return {
    sub: validatedPayload.sub,
    tv: validatedPayload.tv,
    type: validatedPayload.type,
  };
}

