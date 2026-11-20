/**
 * Política padrão de autorização para lançamento de notas.
 * @sdd SPEC-002 / CA-002.3
 */
import type { AutorizacaoNota, Identidade, Turma } from './ports.js';

export class PoliticaNotaPadrao implements AutorizacaoNota {
  podeLancar(identidade: Identidade, turma: Turma): boolean {
    if (identidade.roles.includes('coordenador') || identidade.roles.includes('admin')) {
      return true;
    }
    return (
      identidade.roles.includes('professor') &&
      turma.professorId === identidade.userId &&
      turma.ativa
    );
  }
}

export class AcessoNegadoError extends Error {
  constructor() {
    super('Sem permissão para lançar nota nesta turma');
    this.name = 'AcessoNegadoError';
  }
}
