import { Module } from '@nestjs/common';
import { AuthCommonModule } from '../../../common/auth/auth-common.module';
import { RolesApplicationModule } from '../application/roles-application.module';
import { RolesController } from './controllers/roles.controller';

@Module({
  imports: [RolesApplicationModule, AuthCommonModule],
  controllers: [RolesController],
})
export class RolesPresentationModule {}
