from datetime import datetime
from enum import Enum
import uuid

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.database.connection import Base


class ProcessingStatus(str, Enum):
    """Lifecycle states for asynchronous lecture ingestion/analysis."""

    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class TimestampMixin:
    """Shared creation and update timestamps for ORM models."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class Course(TimestampMixin, Base):
    """Top-level grouping so lectures can belong to a subject or term."""

    __tablename__ = "courses"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    code: Mapped[str | None] = mapped_column(String(32), index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)

    lectures: Mapped[list["Lecture"]] = relationship(
        back_populates="course",
        cascade="all, delete-orphan",
    )


class Lecture(TimestampMixin, Base):
    """Core lecture record representing an uploaded recording, video, or session."""

    __tablename__ = "lectures"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    course_id: Mapped[str | None] = mapped_column(
        ForeignKey("courses.id", ondelete="SET NULL"),
        index=True,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    source_uri: Mapped[str | None] = mapped_column(String(1024))
    duration_seconds: Mapped[int | None] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(
        String(32),
        default=ProcessingStatus.PENDING.value,
        index=True,
        nullable=False,
    )

    course: Mapped[Course | None] = relationship(back_populates="lectures")
    transcript: Mapped["LectureTranscript | None"] = relationship(
        back_populates="lecture",
        uselist=False,
        cascade="all, delete-orphan",
    )
    artifacts: Mapped[list["LectureArtifact"]] = relationship(
        back_populates="lecture",
        cascade="all, delete-orphan",
    )


class LectureTranscript(TimestampMixin, Base):
    """Full text and optional structured segments for a lecture."""

    __tablename__ = "lecture_transcripts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    lecture_id: Mapped[str] = mapped_column(
        ForeignKey("lectures.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    language: Mapped[str] = mapped_column(String(16), default="en", nullable=False)
    full_text: Mapped[str] = mapped_column(Text, nullable=False)
    segments_json: Mapped[str | None] = mapped_column(Text)

    lecture: Mapped[Lecture] = relationship(back_populates="transcript")


class LectureArtifact(TimestampMixin, Base):
    """Derived outputs such as summaries, flashcards, chapters, or quizzes."""

    __tablename__ = "lecture_artifacts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    lecture_id: Mapped[str] = mapped_column(
        ForeignKey("lectures.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    kind: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)

    lecture: Mapped[Lecture] = relationship(back_populates="artifacts")