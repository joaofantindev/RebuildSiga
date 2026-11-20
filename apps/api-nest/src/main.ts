/** Bootstrap da API de escrita (Nest.js). @sdd ADR-001 */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { loadConfig } from './config.js';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
})
class AppModule {}

async function bootstrap() {
  const config = loadConfig();
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true });
  await app.listen(config.port);
  console.log(`[api-nest] escrita ouvindo na porta ${config.port} (${config.nodeEnv})`);
}

bootstrap().catch((err) => {
  console.error('[api-nest] falha no boot:', err);
  process.exit(1);
});
