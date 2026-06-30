import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';
import { AuthConfig } from '../../../../config/auth.config';
import { AuthenticatedUserReader } from '../../application/services/authenticated-user-reader.service';
import { UserStatus } from '../../../users/domain/enums/user-status.enum';
import { validateAccessTokenPayload } from './access-token-payload';
import { createCookieJwtExtractor } from './jwt-cookie.extractor';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly authenticatedUserReader: AuthenticatedUserReader,
  ) {
    const auth = configService.getOrThrow<AuthConfig>('auth');

    super({
      jwtFromRequest: createCookieJwtExtractor(auth.cookies.accessTokenName),
      secretOrKey: auth.accessToken.secret,
      issuer: auth.issuer,
      audience: auth.audience,
      ignoreExpiration: false,
    });
  }

  async validate(payload: unknown): Promise<AuthenticatedUser> {
    const validatedPayload = validateAccessTokenPayload(payload);
    const user = await this.authenticatedUserReader.findByUserId(
      validatedPayload.sub,
    );

    if (!user) {
      throw new UnauthorizedException('Authenticated user no longer exists.');
    }

    if (user.status !== UserStatus.Active) {
      throw new UnauthorizedException('Authenticated user is not active.');
    }

    if (user.tokenVersion !== validatedPayload.tv) {
      throw new UnauthorizedException('Session has been revoked.');
    }

    return user;
  }
}
