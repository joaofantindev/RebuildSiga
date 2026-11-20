/**
 * Portas (interfaces) — DIP: o domínio não depende de infraestrutura.
 * @sdd SPEC-002, SPEC-003, SPEC-004
 */
import type { Role } from './value-objects.js';

export interface Aluno {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  ativo: boolean;
}

export interface Turma {
  id: string;
  disciplinaId: string;
  professorId: string;
  ano: number;
  semestre: number;
  capacidade: number;
  ativa: boolean;
}

export interface Matricula {
  id: string;
  alunoId: string;
  turmaId: string;
  status: 'ativa' | 'cancelada';
}

/** Porta de leitura — aponta para o Postgres de leitura. @sdd SPEC-003 */
export interface ReadRepository {
  findAluno(id: string): Promise<Aluno | null>;
  listAlunos(page: number, limit: number): Promise<{ items: Aluno[]; total: number }>;
  findTurma(id: string): Promise<Turma | null>;
  countMatriculas(turmaId: string): Promise<number>;
}

/** Porta de escrita — aponta para o Postgres de escrita. @sdd SPEC-003 */
export interface WriteRepository {
  saveMatricula(m: Matricula): Promise<void>;
  findMatricula(alunoId: string, turmaId: string): Promise<Matricula | null>;
  saveNota(input: {
    matriculaId: string;
    bimestre: number;
    valor: number;
  }): Promise<void>;
}

export interface Identidade {
  userId: string;
  roles: readonly Role[];
}

/** Política de autorização injetável — OCP. @sdd CA-002.3 */
export interface AutorizacaoNota {
  podeLancar(identidade: Identidade, turma: Turma): boolean;
}

/** Cache best-effort — @sdd SPEC-004 */
export interface Cache {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  invalidate(prefix: string): Promise<void>;
}
