"""API de leitura (FastAPI). @sdd ADR-001, SPEC-003"""
from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

from .config import get_settings

settings = get_settings()
app = FastAPI(title="SIGA-Etec Leitura", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Replica-Lag"],
)


class Student(BaseModel):
    id: str
    nome: str
    matricula: str
    email: EmailStr
    ativo: bool
    curso: str | None = None
    turma: str | None = None


class PagedStudents(BaseModel):
    items: list[Student]
    page: int
    total: int


class GradeItem(BaseModel):
    disciplina: str
    professor: str
    b1: float | None = None
    b2: float | None = None
    b3: float | None = None
    b4: float | None = None
    media: float | None = None
    faltas: int = 0
    situacao: str = "Cursando"


class Boletim(BaseModel):
    aluno: Student
    periodo: str
    disciplinas: list[GradeItem]
    mediaGeral: float | None = None
    frequenciaGeral: float | None = None


# Dados de exemplo em memória (substituir por Postgres de leitura na Fase 2)
_STUDENTS = [
    Student(
        id="a1",
        nome="Ana Souza",
        matricula="2026001",
        email="ana@etec.sp.gov.br",
        ativo=True,
        curso="Desenvolvimento de Sistemas",
        turma="1º DS - A",
    ),
    Student(
        id="a2",
        nome="Bruno Lima",
        matricula="2026002",
        email="bruno.lima@etec.sp.gov.br",
        ativo=True,
        curso="Desenvolvimento de Sistemas",
        turma="1º DS - A",
    ),
    Student(
        id="a3",
        nome="Carla Mendes",
        matricula="2026003",
        email="carla.mendes@etec.sp.gov.br",
        ativo=True,
        curso="Administração",
        turma="2º ADM - B",
    ),
]

_BOLETINS: dict[str, Boletim] = {
    "2026001": Boletim(
        aluno=_STUDENTS[0],
        periodo="2026 - 1º semestre",
        mediaGeral=8.1,
        frequenciaGeral=94.0,
        disciplinas=[
            GradeItem(disciplina="Programação Web", professor="Marcos Silva", b1=8.5, b2=7.5, media=8.0, faltas=2, situacao="Cursando"),
            GradeItem(disciplina="Banco de Dados", professor="Paula Rocha", b1=9.0, b2=8.0, media=8.5, faltas=0, situacao="Cursando"),
            GradeItem(disciplina="Lógica de Programação", professor="Renato Alves", b1=7.0, b2=8.0, media=7.5, faltas=4, situacao="Cursando"),
            GradeItem(disciplina="Design Digital", professor="Juliana Costa", b1=8.0, b2=8.5, media=8.3, faltas=1, situacao="Cursando"),
            GradeItem(disciplina="Inglês Instrumental", professor="Fernanda Dias", b1=8.5, b2=8.0, media=8.3, faltas=0, situacao="Cursando"),
        ],
    ),
    "2026002": Boletim(
        aluno=_STUDENTS[1],
        periodo="2026 - 1º semestre",
        mediaGeral=7.2,
        frequenciaGeral=88.0,
        disciplinas=[
            GradeItem(disciplina="Programação Web", professor="Marcos Silva", b1=7.0, b2=6.5, media=6.8, faltas=6, situacao="Cursando"),
            GradeItem(disciplina="Banco de Dados", professor="Paula Rocha", b1=7.5, b2=7.0, media=7.3, faltas=3, situacao="Cursando"),
            GradeItem(disciplina="Lógica de Programação", professor="Renato Alves", b1=6.5, b2=7.5, media=7.0, faltas=5, situacao="Cursando"),
        ],
    ),
}


@app.get("/students", response_model=PagedStudents)
def list_students(
    response: Response,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
) -> PagedStudents:
    """Listagem paginada - nunca abre transação de escrita. @sdd CA-003.1"""
    # @sdd CA-003.3: sinaliza lag de replicação (0 em dev)
    response.headers["X-Replica-Lag"] = "0"
    start = (page - 1) * limit
    return PagedStudents(
        items=_STUDENTS[start : start + limit],
        page=page,
        total=len(_STUDENTS),
    )


@app.get("/students/{student_id}", response_model=Student)
def get_student(student_id: str) -> Student:
    for student in _STUDENTS:
        if student.id == student_id or student.matricula == student_id:
            return student
    raise HTTPException(status_code=404, detail="Aluno não encontrado")


@app.get("/boletim/{matricula}", response_model=Boletim)
def get_boletim(matricula: str) -> Boletim:
    boletim = _BOLETINS.get(matricula)
    if not boletim:
        # MVP: devolve um boletim genérico se o aluno existir
        student = next((s for s in _STUDENTS if s.matricula == matricula), None)
        if not student:
            raise HTTPException(status_code=404, detail="Boletim não encontrado")
        return Boletim(aluno=student, periodo="2026 - 1º semestre", disciplinas=[], mediaGeral=None, frequenciaGeral=None)
    return boletim


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "db": settings.read_url.split(":")[0]}
