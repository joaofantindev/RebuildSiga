"""API de leitura (FastAPI). @sdd ADR-001, SPEC-003"""
from fastapi import FastAPI, Query, Response
from pydantic import BaseModel, EmailStr

from .config import get_settings

settings = get_settings()
app = FastAPI(title="SIGA-Etec Leitura", version="0.1.0")


class Student(BaseModel):
    id: str
    nome: str
    matricula: str
    email: EmailStr
    ativo: bool


class PagedStudents(BaseModel):
    items: list[Student]
    page: int
    total: int


# Dados de exemplo em memória (substituir por Postgres de leitura na Fase 2)
_STUDENTS = [
    Student(
        id="a1",
        nome="Ana Souza",
        matricula="2026001",
        email="ana@etec.sp.gov.br",
        ativo=True,
    )
]


@app.get("/students", response_model=PagedStudents)
def list_students(
    response: Response,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
) -> PagedStudents:
    """Listagem paginada — nunca abre transação de escrita. @sdd CA-003.1"""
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
        if student.id == student_id:
            return student
    from fastapi import HTTPException

    raise HTTPException(status_code=404, detail="Aluno não encontrado")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "db": settings.read_url.split(":")[0]}
