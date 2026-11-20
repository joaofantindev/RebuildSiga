# SPEC-005 — Interface web (Astro)

**Status:** draft
**Owner:** frontend / design
**Harness:** `.harness/e2e/web.e2e.spec.ts`

## Objetivo
Portal web responsivo e acessível para alunos, professores e coordenação,
com design system consistente (persona: Engenheiro de Design Sênior).

## Requisitos

- RF-005.1: Astro com ilhas de interatividade (botões de nota, filtros).
- RF-005.2: Design tokens: cores, espaçamentos, tipografia em `packages/shared`.
- RF-005.3: WCAG 2.1 AA: contraste, foco visível, navegação por teclado.
- RF-005.4: Layouts por perfil (aluno/professor/coordenação).
- RF-005.5: Estado de carregamento e erro em todas as listagens.

## Critérios de aceite

- CA-005.1: Login funcional via formulário. **Teste:** `web.e2e.spec.ts › login`
- CA-005.2: Nota aparece após lançamento. **Teste:** `web.e2e.spec.ts › nota refletida`
- CA-005.3: Navegação por Tab sem armadilha. **Teste:** `web.e2e.spec.ts › teclado`
- CA-005.4: Contraste AA nos tokens. **Teste:** `web.e2e.spec.ts › contraste`
