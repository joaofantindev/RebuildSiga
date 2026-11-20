"""Configuração da API de leitura — fail-fast. @sdd SPEC-003 / CA-003.4"""
from functools import lru_cache
import os


class Settings:
    def __init__(self) -> None:
        self.node_env = os.getenv("NODE_ENV", "development")
        is_prod = self.node_env == "production"
        self.read_url = os.getenv("DATABASE_READ_URL", "" if is_prod else "sqlite:///:memory:")
        self.write_url = os.getenv("DATABASE_WRITE_URL", "" if is_prod else "sqlite:///:memory:")
        self.redis_url = os.getenv("REDIS_URL")
        self.cache_ttl = int(os.getenv("CACHE_TTL", "300"))

        if is_prod and not self.read_url:
            raise RuntimeError("DATABASE_READ_URL é obrigatória em produção")


@lru_cache
def get_settings() -> Settings:
    return Settings()
