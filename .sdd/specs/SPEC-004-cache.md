# SPEC-004 — Cache e invalidação (Redis)

**Status:** draft
**Owner:** backend / sistemas
**Harness:** `.harness/integration/cache.int.spec.ts`

## Objetivo
Reduzir carga no banco de leitura com cache de consultas e invalidação
determinística por domínio.

## Requisitos

- RF-004.1: Chaves no formato `siga:{dominio}:{id}:{versao}`.
- RF-004.2: TTL padrão 300s, configurável.
- RF-004.3: Invalidação por prefixo após comando de escrita:
  - `siga:turma:*`, `siga:nota:*`, etc.
- RF-004.4: Cache é **best-effort**: falha do Redis não derruba a API.
- RF-004.5: Em dev sem Redis, cache em memória (Map com TTL).

## Critérios de aceite

- CA-004.1: 2ª leitura acerta cache. **Teste:** `cache.int.spec.ts › hit`
- CA-004.2: Escrita invalida chaves do domínio. **Teste:** `cache.int.spec.ts › invalidação`
- CA-004.3: Redis fora → ainda responde 200. **Teste:** `cache.int.spec.ts › degrade`
- CA-004.4: TTL expirado busca novamente. **Teste:** `cache.int.spec.ts › expiração`
