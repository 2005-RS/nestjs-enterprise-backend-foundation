import { SetMetadata } from '@nestjs/common';
import { PERMISSION_MATCH_MODE_KEY } from '../constants/auth.constants';
import { PermissionMatchMode } from '../enums/permission-match-mode.enum';

export function PermissionMatch(
  matchMode: PermissionMatchMode,
): MethodDecorator & ClassDecorator {
  return SetMetadata(PERMISSION_MATCH_MODE_KEY, matchMode);
}
