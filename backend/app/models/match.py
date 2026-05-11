import uuid
from sqlalchemy import Column, String, Integer, Boolean, Date, DateTime, Text, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
from app.core.enums import MatchResult, ReviewStatus


class Match(Base):
    __tablename__ = "matches"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    date = Column(Date, nullable=False)
    map = Column(String(50), nullable=False)
    agent = Column(String(50), nullable=False)
    role = Column(String(30), nullable=False)
    game_mode = Column(String(30), default="Competitive")
    result = Column(SAEnum(MatchResult), nullable=False)
    team_score = Column(Integer, nullable=False)
    enemy_score = Column(Integer, nullable=False)
    acs = Column(Integer, nullable=False)
    kills = Column(Integer, nullable=False)
    deaths = Column(Integer, nullable=False)
    assists = Column(Integer, nullable=False)
    rank = Column(String(20))
    side_started = Column(String(10))
    queue_type = Column(String(20))
    mental_state = Column(Text)
    energy_level = Column(Integer)
    warmup_completed = Column(Boolean, default=False)
    vod_link = Column(String(500))
    match_notes = Column(Text)
    good_round_note = Column(Text)
    thrown_round_note = Column(Text)
    repeat_mistake_note = Column(Text)
    review_status = Column(SAEnum(ReviewStatus), default=ReviewStatus.NOT_REVIEWED)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    death_breakdowns = relationship("DeathBreakdown", back_populates="match", cascade="all, delete-orphan")
    round_reviews = relationship("RoundReview", back_populates="match", cascade="all, delete-orphan")
