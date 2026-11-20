# SPEC-001 — Autenticação e identidade

**Status:** draft
**Owner:** backend
**Harness:** `.harness/unit/auth.spec.ts`, `.harness/integration/auth.int.spec.ts`

## Objetivo
Fornecer autenticação centralizada para todos os serviços do SIGA, com perfis
(aluno, professor, coordenador, admin) e tokens curtos renováveis.

## Requisitos funcionais

- RF-001.1: Login via `POST /auth/login` com email + senha (hash bcrypt/argon2).
- RF-001.2: Emissão de access token (JWT, 15 min) e refresh token (opaco, 7 dias).
- RF-001.3: Refresh via `POST /auth/refresh` rotacionando o token opaco.
- RF-001.4: Logout revoga o refresh token no Redis.
- RF-001.5: `GET /auth/me` retorna identidade + perfis do usuário.

## Requisitos não funcionais

- RNF-001.1: Senhas nunca em logs nem em respostas.
- RNF-001.2: Tokens assinados com chave rotacionável via env.
- RNF-001.3: Rate limit de 5 tentativas/minuto por IP no login.

## Critérios de aceite

- CA-001.1: Dados válidos → 200 com access+refresh. **Teste:** `auth.spec.ts › login retorna tokens`
- CA-001.2: Senha inválida → 401 sem vazar se o usuário existe. **Teste:** `auth.spec.ts › login inválido é genérico`
- CA-001.3: Refresh reutilizado → 401 e toda a família revogada. **Teste:** `auth.int.spec.ts › reuse detection`
- CA-001.4: Após logout, refresh antigo falha. **Teste:** `auth.int.spec.ts › logout revoga`
- CA-001.5: 6ª tentativa em 1 min → 429. **Teste:** `auth.int.spec.ts › rate limit`

## Fora de escopo
- SSO / OAuth externo (fase futura)
- MFA (fase futura)
