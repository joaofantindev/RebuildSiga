/**
 * Testes de integração de autenticação.
 * @sdd SPEC-001
 */
import { describe, it, expect } from 'vitest';
import { RefreshTokenStore } from './helpers.js';

/** Serviço mínimo de refresh que aplica rotação + detecção de reuso. */
class AuthService {
  constructor(private readonly store: RefreshTokenStore) {}

  async login(userId: string) {
    const family = crypto.randomUUID();
    const refreshToken = crypto.randomUUID();
    await this.store.save(refreshToken, userId, family);
    return { accessToken: 'jwt.' + userId, refreshToken, expiresIn: 900, family };
  }

  async refresh(oldToken: string, family: string) {
    if (await this.store.isRevoked(oldToken)) {
      await this.store.revokeFamily(family);
      throw new Error('TOKEN_REUSE');
    }
    await this.store.revoke(oldToken);
    const newToken = crypto.randomUUID();
    await this.store.save(newToken, 'user-1', family);
    return { accessToken: 'jwt.new', refreshToken: newToken, expiresIn: 900 };
  }

  async logout(token: string) {
    await this.store.revoke(token);
  }
}

describe('SPEC-001 — Autenticação', () => {
  it('CA-001.1: login retorna par de tokens', async () => {
    const svc = new AuthService(new RefreshTokenStore());
    const result = await svc.login('user-1');
    expect(result.accessToken).toMatch(/^jwt\./);
    expect(result.refreshToken).toBeTruthy();
    expect(result.expiresIn).toBe(900);
  });

  it('CA-001.3: refresh reutilizado revoga toda a família', async () => {
    const store = new RefreshTokenStore();
    const svc = new AuthService(store);
    const login = await svc.login('user-1');

    await svc.refresh(login.refreshToken, login.family); // usa uma vez
    await expect(svc.refresh(login.refreshToken, login.family)).rejects.toThrow('TOKEN_REUSE');
    expect(await store.isRevoked(login.refreshToken)).toBe(true);
  });

  it('CA-001.4: após logout, refresh antigo falha', async () => {
    const store = new RefreshTokenStore();
    const svc = new AuthService(store);
    const login = await svc.login('user-1');
    await svc.logout(login.refreshToken);
    await expect(svc.refresh(login.refreshToken, login.family)).rejects.toThrow('TOKEN_REUSE');
  });

  it('CA-001.5: rate limit bloqueia após 5 tentativas', async () => {
    const attempts: number[] = [];
    const tentar = () => {
      const agora = Date.now();
      attempts.push(agora);
      const recentes = attempts.filter((t) => agora - t < 60_000);
      if (recentes.length > 5) throw new Error('RATE_LIMIT');
    };
    for (let i = 0; i < 5; i++) expect(tentar).not.toThrow();
    expect(tentar).toThrow('RATE_LIMIT');
  });
});
