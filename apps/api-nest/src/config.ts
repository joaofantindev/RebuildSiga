/**
 * Configuração com fail-fast (@sdd CA-003.4).
 * Em dev, ausência de Postgres cai para SQLite.
 */
export interface Config {
  port: number;
  writeUrl: string;
  readUrl: string;
  redisUrl?: string;
  jwtSecret: string;
  nodeEnv: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const isProd = nodeEnv === 'production';

  const writeUrl = env.DATABASE_WRITE_URL ?? (isProd ? '' : 'sqlite::memory:');
  const readUrl = env.DATABASE_READ_URL ?? (isProd ? '' : 'sqlite::memory:');

  if (isProd && (!writeUrl || !readUrl)) {
    throw new Error('DATABASE_WRITE_URL e DATABASE_READ_URL são obrigatórias em produção');
  }
  if (!env.JWT_SECRET && isProd) {
    throw new Error('JWT_SECRET é obrigatório em produção');
  }

  return {
    port: Number(env.PORT ?? 3000),
    writeUrl,
    readUrl,
    redisUrl: env.REDIS_URL,
    jwtSecret: env.JWT_SECRET ?? 'dev-secret-change-me',
    nodeEnv,
  };
}
