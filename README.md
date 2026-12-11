# SIGA-Etec (refazimento)

Projeto orientado a **SDD (Spec-Driven Development)** com **harness** de testes em camadas.
Objetivo: refazer o SIGA (plataforma da Etec) com base sólida e identidade visual melhorada.

## Estrutura

```
.sdd/                 Especificações, contratos e decisões (fonte da verdade)
  specs/              SPEC-001..005
  contracts/          OpenAPI único
  decisions/          ADRs
.harness/             unit / integration / contract / e2e
apps/
  api-nest/           Escrita (comandos) - Nest.js :3000
  api-fastapi/        Leitura (queries) - FastAPI :8000
  web/                Portal - Astro :4321
packages/shared/      Domínio, tokens e portas compartilhadas
scripts/              sdd-check.mjs
```

## Stack (MVP)

- Node 24.14.1 / npm 11.11.0
- Python 3.14.3
- Astro/Vite (web) + Nest.js (escrita) + FastAPI (leitura)
- Dev: SQLite em memória + cache em memória (sem Docker/Postgres/Redis locais)
- Princípios: SOLID, CQRS, SDD + harness

## Como rodar

Veja `comoRodar.md`. Resumo:

```bash
npm install
python -m pip install -r apps/api-fastapi/requirements.txt

npm run dev:api    # :3000
npm run dev:read   # :8000
npm run dev:web    # :4321
```

Acesse: http://localhost:4321

### Contas de demonstração (MVP)
- Aluno: `ana@etec.sp.gov.br` / `senha12345`
- Professor: `professor@etec.sp.gov.br` / `senha12345`
- Coordenação: `admin@etec.sp.gov.br` / `senha12345`

## Status

- SDD: 5 specs, 22 critérios de aceite cobertos por harness
- MVP web: home, login, painel e boletim com identidade visual renovada
- MVP APIs: login/refresh/logout/me (Nest) + students/boletim/health (FastAPI) com dados de exemplo
- Próximo: persistência real (Postgres write/read), Redis, sessão protegida ponta a ponta, módulos acadêmicos completos
