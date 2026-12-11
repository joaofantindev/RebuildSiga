/**
 * Serviço de autenticação (MVP).
 * @sdd SPEC-001
 */
import {
  Injectable,
  UnauthorizedException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export interface LoginDto {
  email: string;
  password: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  roles: string[];
  matricula?: string;
}

type StoredRefresh = {
  userId: string;
  family: string;
  revoked: boolean;
};

type DemoUser = UserProfile & { password: string };

const DEMO_USERS: DemoUser[] = [
  {
    id: 'u-aluno-1',
    nome: 'Ana Souza',
    email: 'ana@etec.sp.gov.br',
    roles: ['aluno'],
    matricula: '2026001',
    password: 'senha12345',
  },
  {
    id: 'u-prof-1',
    nome: 'Marcos Silva',
    email: 'professor@etec.sp.gov.br',
    roles: ['professor'],
    password: 'senha12345',
  },
  {
    id: 'u-admin-1',
    nome: 'Coordenação Etec',
    email: 'admin@etec.sp.gov.br',
    roles: ['coordenador', 'admin'],
    password: 'senha12345',
  },
];

@Injectable()
export class AuthService {
  private readonly attempts = new Map<string, number[]>();
  private readonly refreshTokens = new Map<string, StoredRefresh>();
  private readonly secret = process.env.JWT_SECRET ?? 'dev-secret-change-me';

  /** @sdd CA-001.1, CA-001.2 */
  async login(dto: LoginDto): Promise<TokenPair & { user: UserProfile }> {
    const email = String(dto?.email ?? '').trim().toLowerCase();
    const password = String(dto?.password ?? '');

    if (!email || password.length < 8) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const user = DEMO_USERS.find((u) => u.email === email);
    if (!user || !this.safeEqual(password, user.password)) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return this.issueTokens(user);
  }

  /** @sdd CA-001.3 */
  async refresh(refreshToken: string): Promise<TokenPair> {
    const token = String(refreshToken ?? '').trim();
    const stored = this.refreshTokens.get(token);

    if (!stored) {
      throw new UnauthorizedException('Token inválido ou reutilizado');
    }

    if (stored.revoked) {
      // reuse detection: revoke whole family
      for (const [key, value] of this.refreshTokens.entries()) {
        if (value.family === stored.family) value.revoked = true;
        this.refreshTokens.set(key, value);
      }
      throw new UnauthorizedException('Token inválido ou reutilizado');
    }

    stored.revoked = true;
    this.refreshTokens.set(token, stored);

    const user = DEMO_USERS.find((u) => u.id === stored.userId);
    if (!user) {
      throw new UnauthorizedException('Token inválido ou reutilizado');
    }

    const next = this.issueTokens(user, stored.family);
    return { accessToken: next.accessToken, refreshToken: next.refreshToken, expiresIn: next.expiresIn };
  }

  /** @sdd CA-001.4 */
  async logout(refreshToken: string): Promise<{ ok: true }> {
    const token = String(refreshToken ?? '').trim();
    const stored = this.refreshTokens.get(token);
    if (stored) {
      stored.revoked = true;
      this.refreshTokens.set(token, stored);
    }
    return { ok: true };
  }

  /** @sdd SPEC-001 /auth/me */
  async me(authorization?: string): Promise<UserProfile> {
    const token = this.extractBearer(authorization);
    const payload = this.verifyAccessToken(token);
    const user = DEMO_USERS.find((u) => u.id === payload.sub);
    if (!user) throw new UnauthorizedException('Não autenticado');
    return this.publicUser(user);
  }

  /** @sdd CA-001.5 */
  checkRateLimit(ip: string): void {
    const now = Date.now();
    const recent = (this.attempts.get(ip) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= 5) {
      throw new HttpException('Muitas tentativas', HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    this.attempts.set(ip, recent);
  }

  private issueTokens(user: DemoUser, family = randomUUID()): TokenPair & { user: UserProfile } {
    const accessToken = this.createAccessToken(user);
    const refreshToken = randomUUID();
    this.refreshTokens.set(refreshToken, { userId: user.id, family, revoked: false });
    return {
      accessToken,
      refreshToken,
      expiresIn: 900,
      user: this.publicUser(user),
    };
  }

  private createAccessToken(user: DemoUser): string {
    const header = this.b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = this.b64url(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        nome: user.nome,
        roles: user.roles,
        matricula: user.matricula ?? null,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 900,
      }),
    );
    const signature = this.b64url(
      createHmac('sha256', this.secret).update(`${header}.${payload}`).digest(),
    );
    // keep "jwt." prefix compatibility with earlier MVP behavior
    return `jwt.${header}.${payload}.${signature}`;
  }

  private verifyAccessToken(token: string): { sub: string; exp: number } {
    const raw = token.startsWith('jwt.') ? token.slice(4) : token;
    const parts = raw.split('.');
    if (parts.length !== 3) throw new UnauthorizedException('Não autenticado');

    const [header, payload, signature] = parts;
    const expected = this.b64url(createHmac('sha256', this.secret).update(`${header}.${payload}`).digest());
    if (!this.safeEqual(signature, expected)) {
      throw new UnauthorizedException('Não autenticado');
    }

    let parsed: { sub?: string; exp?: number };
    try {
      parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    } catch {
      throw new UnauthorizedException('Não autenticado');
    }

    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Não autenticado');
    }

    return { sub: parsed.sub, exp: parsed.exp };
  }

  private extractBearer(authorization?: string): string {
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Não autenticado');
    }
    return authorization.slice('Bearer '.length).trim();
  }

  private publicUser(user: DemoUser): UserProfile {
    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      roles: user.roles,
      matricula: user.matricula,
    };
  }

  private b64url(value: string | Buffer): string {
    return Buffer.from(value).toString('base64url');
  }

  private safeEqual(a: string, b: string): boolean {
    const aa = Buffer.from(a);
    const bb = Buffer.from(b);
    if (aa.length !== bb.length) return false;
    return timingSafeEqual(aa, bb);
  }
}
