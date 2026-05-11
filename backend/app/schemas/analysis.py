from pydantic import BaseModel, field_validator
from typing import Optional, Any, Dict, List
from datetime import date, datetime
from uuid import UUID
from app.core.enums import (
    DeathCategory, Side, RoundOutcome, PersonalOutcome,
    InsightType, TacticalFocusCategory
)


# --- Death Breakdown ---

class DeathBreakdownCreate(BaseModel):
    category: DeathCategory
    reason: Optional[str] = None
    count: int
    notes: Optional[str] = None

    @field_validator("count")
    @classmethod
    def non_negative(cls, v):
        if v < 0:
            raise ValueError("Count must be non-negative")
        return v


class DeathBreakdownOut(BaseModel):
    id: UUID
    match_id: UUID
    category: DeathCategory
    reason: Optional[str]
    count: int
    notes: Optional[str]

    model_config = {"from_attributes": True}


class DeathBreakdownBulk(BaseModel):
    breakdowns: List[DeathBreakdownCreate]


# --- Round Review ---

class RoundReviewCreate(BaseModel):
    round_number: int
    side: Optional[Side] = None
    round_outcome: Optional[RoundOutcome] = None
    personal_outcome: Optional[PersonalOutcome] = None
    mistake_category: Optional[DeathCategory] = None
    what_happened: Optional[str] = None
    key_decision: Optional[str] = None
    correct_alternative: Optional[str] = None
    lesson: Optional[str] = None


class RoundReviewOut(BaseModel):
    id: UUID
    match_id: UUID
    round_number: int
    side: Optional[Side]
    round_outcome: Optional[RoundOutcome]
    personal_outcome: Optional[PersonalOutcome]
    mistake_category: Optional[DeathCategory]
    what_happened: Optional[str]
    key_decision: Optional[str]
    correct_alternative: Optional[str]
    lesson: Optional[str]

    model_config = {"from_attributes": True}


# --- Tactical Insight ---

class InsightOut(BaseModel):
    id: UUID
    insight_type: InsightType
    message: str
    evidence: Optional[Dict[str, Any]]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Weekly Focus ---

class WeeklyFocusOut(BaseModel):
    id: UUID
    week_start: date
    week_end: date
    focus_category: TacticalFocusCategory
    focus_statement: str
    reason: Optional[str]
    target_metric: Optional[str]
    practice_instruction: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Analytics ---

class DeathCategoryTotal(BaseModel):
    category: DeathCategory
    label: str
    total: int
    percentage: float


class DashboardSummary(BaseModel):
    total_matches: int
    wins: int
    losses: int
    draws: int
    win_rate: float
    avg_acs: float
    avg_kd: float
    avg_deaths: float
    total_deaths_analyzed: int
    most_common_death_reason: Optional[DeathCategory]
    top_3_mistakes: List[DeathCategoryTotal]
    best_map: Optional[str]
    worst_map: Optional[str]
    best_agent: Optional[str]
    worst_agent: Optional[str]
    review_completion_rate: float


class TrendPoint(BaseModel):
    date: date
    value: float
    label: Optional[str] = None


class MistakeTrend(BaseModel):
    category: DeathCategory
    label: str
    points: List[TrendPoint]


class AnalyticsTrends(BaseModel):
    acs_trend: List[TrendPoint]
    deaths_trend: List[TrendPoint]
    win_loss_trend: List[TrendPoint]
    mistake_trends: List[MistakeTrend]


class MapBreakdown(BaseModel):
    map: str
    total_matches: int
    wins: int
    losses: int
    avg_acs: float
    avg_deaths: float
    top_mistake: Optional[DeathCategory]


class AgentBreakdown(BaseModel):
    agent: str
    total_matches: int
    wins: int
    avg_acs: float
    avg_deaths: float
    top_mistake: Optional[DeathCategory]
