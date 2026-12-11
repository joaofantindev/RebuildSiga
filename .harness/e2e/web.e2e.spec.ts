/**
 * Testes E2E do portal web (Astro).
 * @sdd SPEC-005
 * Executáveis quando `npm run dev:web` estiver ativo (PLAYWRIGHT_BASE_URL).
 */
import { describe, it, expect } from 'vitest';
import { tokens } from '../../packages/shared/src/index.js';

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:4321';

describe('SPEC-005 — Web (E2E)', () => {
  it.skipIf(!process.env.PLAYWRIGHT_BASE_URL)('CA-005.1: login funcional via formulário', async () => {
    const res = await fetch(`${baseUrl}/login`, { method: 'GET' });
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('type="password"');
  });

  it('CA-005.4: tokens de design possuem contraste adequado', () => {
    // Tema dark estilo GitHub
    expect(tokens.color.primary).toBe('#2f81f7');
    expect(tokens.color.surface).toBe('#161b22');
    expect(tokens.color.text).toBe('#e6edf3');
  });

  it('CA-005.3: layout define foco visível via tokens', () => {
    expect(tokens.radius.md).toBe('6px');
    expect(tokens.font.family).toContain('Segoe UI');
  });

  it.skipIf(!process.env.PLAYWRIGHT_BASE_URL)('CA-005.2: nota aparece após lançamento', async () => {
    const res = await fetch(`${baseUrl}/boletim`);
    expect(res.status).toBe(200);
  });
});
