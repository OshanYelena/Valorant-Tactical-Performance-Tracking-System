from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Optional, List
from datetime import date
from uuid import UUID

from app.models.match import Match
from app.models.analysis import DeathBreakdown
from app.schemas.match import MatchCreate, MatchUpdate
from app.core.enums import MatchResult, ReviewStatus, DeathCategory


def create_match(db: Session, data: MatchCreate) -> Match:
    match = Match(**data.model_dump())
    db.add(match)
    db.commit()
    db.refresh(match)
    return match


def get_match(db: Session, match_id: UUID) -> Optional[Match]:
    return db.query(Match).filter(Match.id == match_id).first()


def get_matches(
    db: Session,
    map_name: Optional[str] = None,
    agent: Optional[str] = None,
    result: Optional[MatchResult] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    mistake_category: Optional[DeathCategory] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[Match]:
    q = db.query(Match)
    if map_name:
        q = q.filter(Match.map == map_name)
    if agent:
        q = q.filter(Match.agent == agent)
    if result:
        q = q.filter(Match.result == result)
    if date_from:
        q = q.filter(Match.date >= date_from)
    if date_to:
        q = q.filter(Match.date <= date_to)
    if mistake_category:
        q = q.join(DeathBreakdown).filter(
            and_(DeathBreakdown.category == mistake_category, DeathBreakdown.count > 0)
        )
    return q.order_by(Match.date.desc()).offset(skip).limit(limit).all()


def update_match(db: Session, match_id: UUID, data: MatchUpdate) -> Optional[Match]:
    match = get_match(db, match_id)
    if not match:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(match, field, value)
    db.commit()
    db.refresh(match)
    return match


def delete_match(db: Session, match_id: UUID) -> bool:
    match = get_match(db, match_id)
    if not match:
        return False
    db.delete(match)
    db.commit()
    return True


def get_top_mistake(match: Match) -> Optional[DeathCategory]:
    if not match.death_breakdowns:
        return None
    top = max(match.death_breakdowns, key=lambda d: d.count, default=None)
    return top.category if top and top.count > 0 else None
