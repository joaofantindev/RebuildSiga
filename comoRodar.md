# Como rodar o SIGA-Etec

Guia prático para executar o projeto do zero. O ambiente foi preparado com
**SDD** (especificações em `.sdd/`) e **harness** de testes em `.harness/`.

---

## 1. Pré-requisitos

| Ferramenta | Versão usada | Verificar |
|---|---|---|
| Node.js | 24.14.1 | `node --version` |
| npm | 11.11.0 | `npm --version` |
| Python | 3.14.3 | `python --version` |

> Não é necessário Docker, PostgreSQL nem Redis: em desenvolvimento o projeto
> usa **SQLite em memória** e **cache em memória** (fallback previsto no SDD).
> Na Fase 2, configurações reais entram via variáveis de ambiente.

---

## 2. Instalação (primeira vez)

```bash
# Dependências Node (workspace: apps + packages)
npm install

# Dependências Python (API de leitura)
python -m pip install -r apps/api-fastapi/requirements.txt
```

> O `node_modules` foi removido do entregável. Execute `npm install` acima
> antes de qualquer comando `npm run ...`.

---

## 3. Verificar o projeto (antes de rodar)

```bash
# Confere que todo critério de aceite das specs tem teste no harness
npm run sdd:check

# Executa unit + integration + contract
npm run harness:all
```

Saída esperada: `SDD check OK` e `33 passed`.

---

## 4. Rodar os três serviços

Abra **três terminais** na raiz do projeto:

### Terminal 1 — API de escrita (Nest.js) :3000
```bash
npm run dev:api
```
Login de teste:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"ana@etec.sp.gov.br\",\"password\":\"senha12345\"}"
```

### Terminal 2 — API de leitura (FastAPI) :8000
```bash
npm run dev:read
```
Testar:
```bash
curl http://localhost:8000/students
curl http://localhost:8000/health
```

### Terminal 3 — Portal web (Astro) :4321
```bash
npm run dev:web
```
Acesse: http://localhost:4321

> No Windows, se `curl` apontar para o alias do PowerShell, use `curl.exe`.

---

## 5. Portas e papéis

| Serviço | Porta | Papel (SDD) |
|---|---|---|
| Nest.js | 3000 | Comandos/escrita — `DATABASE_WRITE_URL` |
| FastAPI | 8000 | Queries/leitura — `DATABASE_READ_URL` |
| Astro | 4321 | Interface web / design system |

---

## 6. Variáveis de ambiente (opcional em dev)

Crie um `.env` na raiz se quiser sobrescrever os padrões:

```env
NODE_ENV=development
PORT=3000
DATABASE_WRITE_URL=sqlite::memory:
DATABASE_READ_URL=sqlite::memory:
REDIS_URL=
JWT_SECRET=dev-secret-change-me
API_READ_URL=http://localhost:8000
```

Em **produção** (`NODE_ENV=production`), `DATABASE_WRITE_URL`,
`DATABASE_READ_URL` e `JWT_SECRET` são obrigatórios — o boot falha rápido
(fail-fast, `CA-003.4`).

---

## 7. Comandos úteis

```bash
npm run harness:unit         # só testes unitários
npm run harness:integration  # integração (fakes, sem banco real)
npm run harness:contract     # contrato OpenAPI + CQRS
npm run harness:e2e          # E2E (precisa do PLAYWRIGHT_BASE_URL)
npm run build -w @siga/web   # build estático do portal
npm run build -w @siga/api-nest
python -m compileall -q apps/api-fastapi/app
```

---

## 8. Solução de problemas

| Sintoma | Causa provável | Solução |
|---|---|---|
| `'npm' não é reconhecido` / módulos faltando | `node_modules` removido | `npm install` |
| `No module named uvicorn` | deps Python não instaladas | `pip install -r apps/api-fastapi/requirements.txt` |
| `No module named email_validator` | falta o validador de e-mail | `pip install email-validator` |
| `500` no `/auth/login` | DI do Nest sem metadados | já corrigido com `@Inject(AuthService)` |
| Porta em uso | processo anterior vivo | `Stop-Process -Id <pid> -Force` (Windows) |

---

## 9. Estrutura resumida

```
.sdd/          specs, contratos e ADRs (fonte da verdade)
.harness/      testes unit/integration/contract/e2e
apps/
  api-nest/    escrita  :3000
  api-fastapi/ leitura  :8000
  web/         portal   :4321
packages/shared/ domínio, portas e tokens
scripts/sdd-check.mjs
```
