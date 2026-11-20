# SPEC-003 — Separação escrita/leitura (CQRS)

**Status:** draft
**Owner:** backend / sistemas
**Harness:** `.harness/contract/cqrs.contract.spec.ts`

## Objetivo
Isolar escrita (POST/PUT/PATCH/DELETE) no Postgres de escrita e leitura
(GET) no Postgres de leitura, com replicação lógica e fallback controlado.

## Requisitos

- RF-003.1: Comandos → `DATABASE_WRITE_URL`.
- RF-003.2: Queries → `DATABASE_READ_URL`.
- RF-003.3: Nenhum endpoint de leitura pode abrir transação de escrita.
- RF-003.4: Lag de replicação > 5s expõe header `X-Replica-Lag`.
- RF-003.5: Em dev sem Postgres, ambos apontam para SQLite.

## Critérios de aceite

- CA-003.1: Query usa apenas repositório de leitura. **Teste:** `cqrs.contract.spec.ts › read usa read-db`
- CA-003.2: Command usa apenas repositório de escrita. **Teste:** `cqrs.contract.spec.ts › write usa write-db`
- CA-003.3: Lag alto sinalizado. **Teste:** `cqrs.contract.spec.ts › header de lag`
- CA-003.4: Config inválida falha no boot (fail-fast). **Teste:** `boot.spec.ts › config inválida`
