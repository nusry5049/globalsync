import os
import json
from sqlmodel import SQLModel, create_engine, Session, Field, select
from typing import Optional
from datetime import datetime, timezone
import redis

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./weather_fusion.db")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# SQLModel SQLite caching
engine = create_engine(DATABASE_URL, echo=False)

class WeatherCache(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    location_name: str = Field(index=True, unique=True)
    data_json: str
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session

# Redis caching setup (optional)
redis_client = None
try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    redis_client.ping()
except Exception:
    redis_client = None
