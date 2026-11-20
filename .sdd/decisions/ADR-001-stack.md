# ADR-001 — Stack poliglota com CQRS

**Status:** accepted
**Data:** 2026-11-19

## Contexto
O SIGA precisa separar claramente escrita de leitura, suportar operação acadêmica
transacional e consultas de alta leitura (boletins, listagens), além de um portal web.

## Decisão
- **Nest.js (Node/TypeScript)** para comandos/escrita — ecossistema maduro, DI e SOLID.
- **FastAPI (Python)** para consultas/leitura — performance assíncrona e tipagem Pydantic.
- **Astro** para o portal web — zero-JS por padrão, ilhas quando necessário.
- **2x PostgreSQL**: `write` (transacional) e `read` (replicado).
- **Redis**: cache, refresh tokens e rate limit.
- **SQLite**: fallback de desenvolvimento e testes (conforme `projeto.md`).

## Consequências
- Positivo: escalabilidade independente de leitura/escrita.
- Negativo: complexidade operacional (replicação, contratos entre serviços).
- Mitigação: contrato OpenAPI único em `.sdd/contracts/` + harness de contrato.
