from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from uuid import UUID

from app.core.database import get_db
from app.core.enums import MatchResult, DeathCategory
from app.schemas.match import MatchCreate, MatchUpdate, MatchOut, MatchDetail, MatchListItem
from app.schemas.analysis import DeathBreakdownOut, DeathBreakdownBulk, RoundReviewCreate, RoundReviewOut
from app.services import match_service, analysis_service

router = APIRouter(prefix="/matches", tags=["matches"])


@router.post("/", response_model=MatchOut, status_code=201)
def create_match(data: MatchCreate, db: Session = Depends(get_db)):
    return match_service.create_match(db, data)


@router.get("/", response_model=List[MatchListItem])
def list_matches(
    map_name: Optional[str] = Query(None, alias="map"),
    agent: Optional[str] = None,
    result: Optional[MatchResult] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    mistake_category: Optional[DeathCategory] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    matches = match_service.get_matches(
        db, map_name=map_name, agent=agent, result=result,
        date_from=date_from, date_to=date_to,
        mistake_category=mistake_category, skip=skip, limit=limit,
    )
    items = []
    for m in matches:
        top = match_service.get_top_mistake(m)
        item = MatchListItem.model_validate(m)
        item.top_mistake = top
        items.append(item)
    return items


@router.get("/{match_id}", response_model=MatchDetail)
def get_match(match_id: UUID, db: Session = Depends(get_db)):
    match = match_service.get_match(db, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return match


@router.patch("/{match_id}", response_model=MatchOut)
def update_match(match_id: UUID, data: MatchUpdate, db: Session = Depends(get_db)):
    match = match_service.update_match(db, match_id, data)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return match


@router.delete("/{match_id}", status_code=204)
def delete_match(match_id: UUID, db: Session = Depends(get_db)):
    deleted = match_service.delete_match(db, match_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Match not found")


# --- Death Breakdown ---

@router.post("/{match_id}/death-breakdown", response_model=List[DeathBreakdownOut], status_code=201)
def set_death_breakdown(match_id: UUID, data: DeathBreakdownBulk, db: Session = Depends(get_db)):
    match = match_service.get_match(db, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return analysis_service.set_death_breakdown(db, match_id, data)


@router.get("/{match_id}/death-breakdown", response_model=List[DeathBreakdownOut])
def get_death_breakdown(match_id: UUID, db: Session = Depends(get_db)):
    return analysis_service.get_death_breakdown(db, match_id)


# --- Round Reviews ---

@router.post("/{match_id}/rounds", response_model=RoundReviewOut, status_code=201)
def add_round_review(match_id: UUID, data: RoundReviewCreate, db: Session = Depends(get_db)):
    match = match_service.get_match(db, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return analysis_service.create_round_review(db, match_id, data)


@router.get("/{match_id}/rounds", response_model=List[RoundReviewOut])
def get_round_reviews(match_id: UUID, db: Session = Depends(get_db)):
    return analysis_service.get_round_reviews(db, match_id)
