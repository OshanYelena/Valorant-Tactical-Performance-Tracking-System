import uuid
from sqlalchemy import Column, String, Integer, Boolean, Date, DateTime, Text, ForeignKey, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
from app.core.enums import PhaseStatus, RoutineType, TaskStatus, TaskDifficulty, TaskCategory, PlanStatus


class CoachingPhase(Base):
    __tablename__ = "coaching_phases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    phase_number = Column(Integer, nullable=False, unique=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    focus_areas = Column(JSONB, default=list)
    required_activities = Column(JSONB, default=list)
    completion_criteria = Column(JSONB, default=list)
    status = Column(SAEnum(PhaseStatus), default=PhaseStatus.LOCKED)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    routines = relationship("TrainingRoutine", back_populates="phase")


class TrainingRoutine(Base):
    __tablename__ = "training_routines"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    date = Column(Date, nullable=False)
    phase_id = Column(UUID(as_uuid=True), ForeignKey("coaching_phases.id", ondelete="SET NULL"), nullable=True)
    routine_type = Column(SAEnum(RoutineType), nullable=False)
    title = Column(String(200), nullable=False)
    estimated_minutes = Column(Integer, default=30)
    status = Column(SAEnum(TaskStatus), default=TaskStatus.NOT_STARTED)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    phase = relationship("CoachingPhase", back_populates="routines")
    tasks = relationship("TrainingTask", back_populates="routine", cascade="all, delete-orphan")


class TrainingTask(Base):
    __tablename__ = "training_tasks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    routine_id = Column(UUID(as_uuid=True), ForeignKey("training_routines.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(300), nullable=False)
    description = Column(Text)
    category = Column(SAEnum(TaskCategory))
    duration_minutes = Column(Integer, default=10)
    difficulty = Column(SAEnum(TaskDifficulty), default=TaskDifficulty.MEDIUM)
    status = Column(SAEnum(TaskStatus), default=TaskStatus.NOT_STARTED)
    reflection_note = Column(Text)

    routine = relationship("TrainingRoutine", back_populates="tasks")


class WeeklyTrainingPlan(Base):
    __tablename__ = "weekly_training_plans"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    week_start = Column(Date, nullable=False)
    week_end = Column(Date, nullable=False)
    main_focus = Column(String(200))
    phase_focus = Column(String(200))
    target_metric = Column(Text)
    monday_plan = Column(Text)
    tuesday_plan = Column(Text)
    wednesday_plan = Column(Text)
    thursday_plan = Column(Text)
    friday_plan = Column(Text)
    saturday_plan = Column(Text)
    sunday_plan = Column(Text)
    status = Column(SAEnum(PlanStatus), default=PlanStatus.ACTIVE)
    review_notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class TacticalConcept(Base):
    __tablename__ = "tactical_concepts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    phase = Column(String(50))
    explanation = Column(Text)
    example = Column(Text)
    related_mistakes = Column(JSONB, default=list)
    practice_task = Column(Text)
