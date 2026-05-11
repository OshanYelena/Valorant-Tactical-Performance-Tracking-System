from pydantic import BaseModel, field_validator, model_validator
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID
from app.core.enums import MatchResult, ReviewStatus, DeathCategory
from app.schemas.analysis import DeathBreakdownOut, RoundReviewOut


class MatchCreate(BaseModel):
    date: date
    map: str
    agent: str
    role: str
    game_mode: str = "Competitive"
    result: MatchResult
    team_score: int
    enemy_score: int
    acs: int
    kills: int
    deaths: int
    assists: int
    rank: Optional[str] = None
    side_started: Optional[str] = None
    queue_type: Optional[str] = None
    mental_state: Optional[str] = None
    energy_level: Optional[int] = None
    warmup_completed: bool = False
    vod_link: Optional[str] = None
    match_notes: Optional[str] = None
    good_round_note: Optional[str] = None
    thrown_round_note: Optional[str] = None
    repeat_mistake_note: Optional[str] = None

    @field_validator("kills", "deaths", "assists", "acs", "team_score", "enemy_score")
    @classmethod
    def non_negative(cls, v):
        if v < 0:
            raise ValueError("Must be non-negative")
        return v


class MatchUpdate(BaseModel):
    date: Optional[date] = None
    map: Optional[str] = None
    agent: Optional[str] = None
    role: Optional[str] = None
    game_mode: Optional[str] = None
    result: Optional[MatchResult] = None
    team_score: Optional[int] = None
    enemy_score: Optional[int] = None
    acs: Optional[int] = None
    kills: Optional[int] = None
    deaths: Optional[int] = None
    assists: Optional[int] = None
    rank: Optional[str] = None
    side_started: Optional[str] = None
    queue_type: Optional[str] = None
    mental_state: Optional[str] = None
    energy_level: Optional[int] = None
    warmup_completed: Optional[bool] = None
    vod_link: Optional[str] = None
    match_notes: Optional[str] = None
    good_round_note: Optional[str] = None
    thrown_round_note: Optional[str] = None
    repeat_mistake_note: Optional[str] = None
    review_status: Optional[ReviewStatus] = None


class MatchOut(BaseModel):
    id: UUID
    date: date
    map: str
    agent: str
    role: str
    game_mode: str
    result: MatchResult
    team_score: int
    enemy_score: int
    acs: int
    kills: int
    deaths: int
    assists: int
    rank: Optional[str]
    side_started: Optional[str]
    queue_type: Optional[str]
    mental_state: Optional[str]
    energy_level: Optional[int]
    warmup_completed: bool
    vod_link: Optional[str]
    match_notes: Optional[str]
    good_round_note: Optional[str]
    thrown_round_note: Optional[str]
    repeat_mistake_note: Optional[str]
    review_status: ReviewStatus
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MatchDetail(MatchOut):
    death_breakdowns: List[DeathBreakdownOut] = []
    round_reviews: List[RoundReviewOut] = []


class MatchListItem(BaseModel):
    id: UUID
    date: date
    map: str
    agent: str
    role: str
    result: MatchResult
    team_score: int
    enemy_score: int
    acs: int
    kills: int
    deaths: int
    assists: int
    rank: Optional[str]
    review_status: ReviewStatus
    top_mistake: Optional[DeathCategory] = None

    model_config = {"from_attributes": True}
