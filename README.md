# SIGA-Etec (refazimento)

Projeto orientado a **SDD (Spec-Driven Development)** com **harness** de testes em camadas.

## Estrutura

```
.sdd/                 Especificações, contratos e decisões (fonte da verdade)
  specs/              SPEC-001..005
  contracts/          OpenAPI único
  decisions/          ADRs
.harness/             unit / integration / contract / e2e
apps/
  api-nest/           Escrita (comandos) — Nest.js :3000
  api-fastapi/        Leitura (queries) — FastAPI :8000
  web/                Portal — Astro :4321
packages/shared/      Domínio, tokens e portas compartilhadas
scripts/              sdd-check.mjs
```

## Ambiente

- Node 24.14.1 / npm 11.11.0
- Python 3.14.3
- Sem Docker/Postgres/Redis locais → dev usa SQLite em memória + cache em memória

## Comandos

```bash
npm install
npm run sdd:check        # valida que todo critério de aceite tem teste
npm run harness:all      # unit + integration + contract
npm run dev:api          # Nest.js :3000
npm run dev:read         # FastAPI :8000
npm run dev:web          # Astro :4321
```

## Status

- SDD: 5 specs, 22 critérios de aceite cobertos
- Harness: 33 testes verdes
- Fase 1 (atual): domínio, portas, contratos e esqueletos dos 3 apps
- Fase 2: persistência real Postgres (write/read), Redis, replicação
