from backend.app.database import models  # noqa: F401 - registers ORM models on Base.metadata
from backend.app.database.connection import Base, engine


def init_db() -> None:
    """Create all database tables registered on Base.metadata."""
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    init_db()
    print(f"Initialized database schema using engine: {engine.url}")