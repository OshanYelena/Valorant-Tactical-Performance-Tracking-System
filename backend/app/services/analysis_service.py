from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from app.models.analysis import DeathBreakdown, RoundReview
from app.models.match import Match
from app.schemas.analysis import DeathBreakdownCreate, DeathBreakdownBulk, RoundReviewCreate
from app.core.enums import ReviewStatus


# --- Death Breakdown ---

def set_death_breakdown(db: Session, match_id: UUID, data: DeathBreakdownBulk) -> List[DeathBreakdown]:
    """Replace all death breakdowns for a match (upsert pattern)."""
    db.query(DeathBreakdown).filter(DeathBreakdown.match_id == match_id).delete()

    breakdowns = []
    for item in data.breakdowns:
        bd = DeathBreakdown(match_id=match_id, **item.model_dump())
        db.add(bd)
        breakdowns.append(bd)

    # Update review status
    match = db.query(Match).filter(Match.id == match_id).first()
    if match:
        total_entered = sum(item.count for item in data.breakdowns)
        if total_entered > 0:
            match.review_status = ReviewStatus.FULLY_REVIEWED
        elif match.review_status == ReviewStatus.NOT_REVIEWED:
            match.review_status = ReviewStatus.PARTIALLY_REVIEWED

    db.commit()
    for bd in breakdowns:
        db.refresh(bd)
    return breakdowns


def get_death_breakdown(db: Session, match_id: UUID) -> List[DeathBreakdown]:
    return db.query(DeathBreakdown).filter(DeathBreakdown.match_id == match_id).all()


# --- Round Reviews ---

def create_round_review(db: Session, match_id: UUID, data: RoundReviewCreate) -> RoundReview:
    review = RoundReview(match_id=match_id, **data.model_dump())
    db.add(review)

    match = db.query(Match).filter(Match.id == match_id).first()
    if match and match.review_status == ReviewStatus.NOT_REVIEWED:
        match.review_status = ReviewStatus.PARTIALLY_REVIEWED

    db.commit()
    db.refresh(review)
    return review


def get_round_reviews(db: Session, match_id: UUID) -> List[RoundReview]:
    return (
        db.query(RoundReview)
        .filter(RoundReview.match_id == match_id)
        .order_by(RoundReview.round_number)
        .all()
    )
