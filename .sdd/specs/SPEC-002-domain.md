# SPEC-002 — Domínio acadêmico

**Status:** draft
**Owner:** backend
**Harness:** `.harness/unit/domain.spec.ts`, `.harness/integration/domain.int.spec.ts`

## Objetivo
Modelar o núcleo do SIGA: alunos, professores, turmas, disciplinas, matrículas
e notas, seguindo SOLID e separação clara entre entidades e casos de uso.

## Entidades

| Entidade | Campos principais | Invariantes |
|----------|-------------------|-------------|
| Aluno | id, nome, matricula, email, ativo | matricula única |
| Professor | id, nome, email, ativo | email único |
| Disciplina | id, nome, cargaHoraria | cargaHoraria > 0 |
| Turma | id, disciplinaId, ano, semestre, professorId | semestre ∈ {1,2} |
| Matricula | id, alunoId, turmaId, status | única por aluno+turma |
| Nota | id, matriculaId, bimestre, valor | valor ∈ [0,10], bimestre ∈ 1..4 |

## Requisitos funcionais

- RF-002.1: Matrícula só em turma ativa e com vagas.
- RF-002.2: Nota só pode ser lançada por professor da turma ou coordenador.
- RF-002.3: Média final = média aritmética dos 4 bimestres.
- RF-002.4: Aprovação com média >= 6 e frequência >= 75%.

## Critérios de aceite

- CA-002.1: Matrícula duplicada → 409. **Teste:** `domain.spec.ts › matricula duplicada`
- CA-002.2: Nota 11 → 422. **Teste:** `domain.spec.ts › nota fora do intervalo`
- CA-002.3: Professor de outra turma lançando nota → 403. **Teste:** `domain.int.spec.ts › autorização de nota`
- CA-002.4: Média 6.0 + 75% → aprovado. **Teste:** `domain.spec.ts › aprovacao limitrofe`
- CA-002.5: Turma cheia → 409. **Teste:** `domain.int.spec.ts › capacidade`

## Notas de design (SOLID)
- `NotaRepository` é interface; implementações Postgres/SQLite injetadas.
- `CalculadoraMedia` isolada (SRP), testável sem banco.
- `AutorizacaoNota` como politica injetável (OCP/DIP).
