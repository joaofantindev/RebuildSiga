/** Controller de autenticação — @sdd SPEC-001 */
import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import { AuthService, type LoginDto } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Req() req: { ip?: string }) {
    this.auth.checkRateLimit(req.ip ?? 'unknown');
    return this.auth.login(dto);
  }
}
