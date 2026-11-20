# ADR-002 — Harness de testes em camadas

**Status:** accepted
**Data:** 2026-11-19

## Contexto
Specs precisam de verificação automática e determinística, sem depender de
infraestrutura externa instalada na máquina (não há Docker/Postgres/Redis locais).

## Decisão
Harness em 4 camadas sob `.harness/`:
1. **unit** — lógica pura (regras de negócio), sem I/O.
2. **integration** — casos de uso com SQLite em memória + fake Redis.
3. **contract** — valida que ambos os serviços respeitam o OpenAPI.
4. **e2e** — fluxos web (quando o servidor estiver disponível).

Cada critério de aceite das specs mapeia para um teste nomeado pelo ID (ex.: `CA-001.1`).

## Consequências
- #[CA-001.1] etc. rastreáveis no código via comentários `@sdd CA-001.1`.
- Execução rápida em `npm run harness:all`.
