/**
 * Teste de contrato: garante que o OpenAPI reflita as specs SDD.
 * @sdd SPEC-003, ADR-001
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const openapiRaw = readFileSync(resolve(root, '.sdd/contracts/api.openapi.yaml'), 'utf8');

describe('Contrato OpenAPI', () => {
  it('define os dois servidores (escrita e leitura)', () => {
    expect(openapiRaw).toContain('localhost:3000');
    expect(openapiRaw).toContain('localhost:8000');
  });

  it('CA-003.3: expõe header X-Replica-Lag', () => {
    expect(openapiRaw).toContain('X-Replica-Lag');
  });

  it('CA-001.2: login documenta 401', () => {
    expect(openapiRaw).toMatch(/'401':\s*\{\s*description: Credenciais inválidas/);
  });

  it('CA-002.2: GradeInput limita valor a [0,10]', () => {
    expect(openapiRaw).toMatch(/valor: \{ type: number, minimum: 0, maximum: 10 \}/);
  });

  it('CA-001.1: TokenPair exige expiresIn', () => {
    expect(openapiRaw).toMatch(/required: \[accessToken, refreshToken, expiresIn\]/);
  });
});
