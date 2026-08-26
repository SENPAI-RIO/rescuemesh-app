"""
Database setup using SQLAlchemy + SQLite.
SQLite is a single file (rescuemesh.db) — perfect for a prototype,
no separate database server needed. Swap DATABASE_URL for Postgres later.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = "sqlite:///./rescuemesh.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


def init_db():
    from app import models  # noqa: register models with Base before creating tables
    Base.metadata.create_all(bind=engine)


def get_session():
    return SessionLocal()
