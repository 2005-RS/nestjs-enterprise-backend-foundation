import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import {
  readCorrelationId,
  readIpAddress,
  readRequestId,
  readUserAgent,
} from '../../../../common/observability/utils/request-metadata.util';
import {
  AuthenticationRequestContext,
  AuthenticationService,
} from '../../application/services/authentication.service';
import { AuthSessionResponseDto } from '../dtos/auth-session-response.dto';
import { LoginDto } from '../dtos/login.dto';
import { AuthCookieService } from '../services/auth-cookie.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authenticationService: AuthenticationService,
    private readonly authCookieService: AuthCookieService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponseDto> {
    const session = await this.authenticationService.login(
      {
        email: loginDto.email,
        password: loginDto.password,
      },
      this.createRequestContext(request),
    );

    this.authCookieService.writeAuthenticationCookies(response, session);

    return AuthSessionResponseDto.fromSession(session);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponseDto> {
    try {
      const session = await this.authenticationService.refresh(
        this.authCookieService.readRefreshToken(request),
        this.createRequestContext(request),
      );

      this.authCookieService.writeAuthenticationCookies(response, session);

      return AuthSessionResponseDto.fromSession(session);
    } catch (error) {
      this.authCookieService.clearAuthenticationCookies(response);
      throw error;
    }
  }

  private createRequestContext(
    request: Request,
  ): AuthenticationRequestContext {
    return {
      requestId: readRequestId(request),
      correlationId: readCorrelationId(request),
      ip: readIpAddress(request),
      userAgent: readUserAgent(request),
    };
  }
}
