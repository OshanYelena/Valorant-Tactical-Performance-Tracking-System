import uuid
from sqlalchemy import Column, String, Integer, Text, DateTime, Date, ForeignKey, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
from app.core.enums import DeathCategory, Side, RoundOutcome, PersonalOutcome, InsightType, TacticalFocusCategory


class DeathBreakdown(Base):
    __tablename__ = "death_breakdowns"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    match_id = Column(UUID(as_uuid=True), ForeignKey("matches.id", ondelete="CASCADE"), nullable=False)
    category = Column(SAEnum(DeathCategory), nullable=False)
    reason = Column(String(200))
    count = Column(Integer, nullable=False, default=0)
    notes = Column(Text)

    match = relationship("Match", back_populates="death_breakdowns")


class RoundReview(Base):
    __tablename__ = "round_reviews"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    match_id = Column(UUID(as_uuid=True), ForeignKey("matches.id", ondelete="CASCADE"), nullable=False)
    round_number = Column(Integer, nullable=False)
    side = Column(SAEnum(Side))
    round_outcome = Column(SAEnum(RoundOutcome))
    personal_outcome = Column(SAEnum(PersonalOutcome))
    mistake_category = Column(SAEnum(DeathCategory))
    what_happened = Column(Text)
    key_decision = Column(Text)
    correct_alternative = Column(Text)
    lesson = Column(Text)

    match = relationship("Match", back_populates="round_reviews")


class TacticalInsight(Base):
    __tablename__ = "tactical_insights"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    insight_type = Column(SAEnum(InsightType), nullable=False)
    message = Column(Text, nullable=False)
    evidence = Column(JSONB)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class WeeklyFocus(Base):
    __tablename__ = "weekly_focus"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    week_start = Column(Date, nullable=False)
    week_end = Column(Date, nullable=False)
    focus_category = Column(SAEnum(TacticalFocusCategory), nullable=False)
    focus_statement = Column(Text, nullable=False)
    reason = Column(Text)
    target_metric = Column(Text)
    practice_instruction = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
