from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.schemas.analysis import (
    DashboardSummary, AnalyticsTrends, WeeklyFocusOut,
    MapBreakdown, AgentBreakdown
)
from app.services.insight_engine import (
    get_dashboard_summary, get_insights, get_analytics_trends,
    get_map_breakdown, get_agent_breakdown
)
from app.services.focus_engine import compute_weekly_focus, get_focus_history

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db)):
    return get_dashboard_summary(db)


@router.get("/trends", response_model=AnalyticsTrends)
def analytics_trends(db: Session = Depends(get_db)):
    return get_analytics_trends(db)


@router.get("/insights")
def analytics_insights(db: Session = Depends(get_db)):
    return get_insights(db)


@router.get("/weekly-focus", response_model=WeeklyFocusOut | None)
def weekly_focus(match_count: int = 5, db: Session = Depends(get_db)):
    return compute_weekly_focus(db, match_count=match_count)


@router.get("/weekly-focus/history", response_model=List[WeeklyFocusOut])
def weekly_focus_history(db: Session = Depends(get_db)):
    return get_focus_history(db)


@router.get("/maps", response_model=List[MapBreakdown])
def map_breakdown(db: Session = Depends(get_db)):
    return get_map_breakdown(db)


@router.get("/agents", response_model=List[AgentBreakdown])
def agent_breakdown(db: Session = Depends(get_db)):
    return get_agent_breakdown(db)
