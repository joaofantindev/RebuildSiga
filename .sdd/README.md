# SDD — Spec-Driven Development

Este diretório é a **fonte da verdade** do projeto SIGA-Etec.
Nenhum código é escrito sem uma spec correspondente em `.sdd/specs/`.

## Fluxo

1. Escreva/atualize uma spec em `.sdd/specs/NNN-nome.md`
2. Defina contratos em `.sdd/contracts/` (OpenAPI/JSON Schema)
3. Registre decisões em `.sdd/decisions/NNN-nome.md` (ADR)
4. Implemente o código referenciando o ID da spec
5. Garanta que o harness correspondente cubra a spec
6. Execute `npm run harness:all` antes de commitar

## Convenções

- IDs de spec: `SPEC-001`, `SPEC-002`, ...
- IDs de ADR: `ADR-001`, `ADR-002`, ...
- Toda spec deve ter critérios de aceite **testáveis**
- Todo critério de aceite deve mapear para um teste no `.harness/`

## Índice

| ID | Spec | Status |
|----|------|--------|
| SPEC-001 | Autenticação e identidade | draft |
| SPEC-002 | Domínio acadêmico (alunos, turmas, notas) | draft |
| SPEC-003 | Separação escrita/leitura (CQRS) | draft |
| SPEC-004 | Cache e invalidação (Redis) | draft |
| SPEC-005 | Interface web (Astro) | draft |
