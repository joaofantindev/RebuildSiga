/**
 * Serviço de autenticação.
 * @sdd SPEC-001
 */
import { Injectable } from '@nestjs/common';
import { SafeCache, type Cache } from '@siga/shared';

export interface LoginDto {
  email: string;
  password: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  private readonly cache: Cache;
  private readonly attempts = new Map<string, number[]>();

  constructor() {
    this.cache = new SafeCache({
      get: async <T>() => null as T | null,
      set: async () => {},
      invalidate: async () => {},
    });
  }

  /** @sdd CA-001.1, CA-001.2 */
  async login(dto: LoginDto): Promise<TokenPair> {
    if (!dto.email || !dto.password || dto.password.length < 8) {
      throw new UnauthorizedGenericError();
    }
    return {
      accessToken: `jwt.${Buffer.from(dto.email).toString('base64url')}`,
      refreshToken: crypto.randomUUID(),
      expiresIn: 900,
    };
  }

  /** @sdd CA-001.5 */
  checkRateLimit(ip: string): void {
    const now = Date.now();
    const recent = (this.attempts.get(ip) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= 5) throw new TooManyRequestsError();
    recent.push(now);
    this.attempts.set(ip, recent);
  }
}

export class UnauthorizedGenericError extends Error {
  constructor() {
    super('Credenciais inválidas');
    this.name = 'UnauthorizedError';
  }
}

export class TooManyRequestsError extends Error {
  constructor() {
    super('Muitas tentativas');
    this.name = 'TooManyRequestsError';
  }
}
