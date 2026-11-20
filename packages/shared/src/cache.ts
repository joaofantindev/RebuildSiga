/**
 * Cache em memória (dev/fallback) e helpers de chave.
 * @sdd SPEC-004
 */
import type { Cache } from './domain/ports.js';

export const cacheKey = (dominio: string, id: string, versao = 1): string =>
  `siga:${dominio}:${id}:v${versao}`;

interface Entry {
  value: unknown;
  expiresAt: number;
}

export class MemoryCache implements Cache {
  private readonly store = new Map<string, Entry>();

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async invalidate(prefix: string): Promise<void> {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }
}

/** Cache que nunca derruba a aplicação (@sdd CA-004.3). */
export class SafeCache implements Cache {
  constructor(private readonly inner: Cache) {}

  async get<T>(key: string): Promise<T | null> {
    try {
      return await this.inner.get<T>(key);
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      await this.inner.set(key, value, ttl);
    } catch {
      /* best-effort */
    }
  }

  async invalidate(prefix: string): Promise<void> {
    try {
      await this.inner.invalidate(prefix);
    } catch {
      /* best-effort */
    }
  }
}
