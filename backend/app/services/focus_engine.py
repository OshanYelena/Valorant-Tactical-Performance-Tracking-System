"""
Weekly Focus Engine

Selects the highest-frequency death category from the last 5–10 reviewed matches
and generates a structured weekly improvement focus with target metric and drill.
"""
from sqlalchemy.orm import Session
from datetime import date, timedelta
from collections import defaultdict
from typing import Optional
import uuid

from app.models.match import Match
from app.models.analysis import WeeklyFocus
from app.schemas.analysis import WeeklyFocusOut
from app.core.enums import (
    DeathCategory, TacticalFocusCategory, ReviewStatus,
    DEATH_TO_FOCUS, FOCUS_STATEMENTS, FOCUS_PRACTICE
)


DEATH_LABELS = {
    DeathCategory.BAD_MECHANICS: "Bad mechanics",
    DeathCategory.BAD_POSITIONING: "Bad positioning",
    DeathCategory.LACK_OF_INFORMATION: "Lack of information",
    DeathCategory.PANIC_OR_MENTAL_ERROR: "Panic / mental error",
    DeathCategory.BAD_AIM_POSITIONING: "Bad aim / crosshair",
    DeathCategory.UNSAFE_UTILITY_USAGE: "Unsafe utility usage",
    DeathCategory.OVEREXPOSURE: "Overexposure",
    DeathCategory.POOR_TIMING: "Poor timing",
    DeathCategory.ISOLATED_FIGHT: "Isolated fight",
    DeathCategory.TEAMPLAY_ERROR: "Teamplay error",
    DeathCategory.OTHER: "Other",
}


def compute_weekly_focus(db: Session, match_count: int = 5) -> Optional[WeeklyFocusOut]:
    """
    Compute the current weekly focus from recent matches.
    Does NOT persist — call save_weekly_focus() to store it.
    """
    recent_matches = (
        db.query(Match)
        .order_by(Match.date.desc())
        .limit(match_count)
        .all()
    )

    if not recent_matches:
        return None

    # Aggregate death counts by category
    cat_counts: dict = defaultdict(int)
    for match in recent_matches:
        for bd in match.death_breakdowns:
            cat_counts[bd.category] += bd.count

    if not cat_counts:
        return None

    # Find top category
    top_cat = max(cat_counts, key=cat_counts.get)
    top_count = cat_counts[top_cat]
    total_deaths = sum(cat_counts.values())
    pct = round(top_count / total_deaths * 100, 1) if total_deaths else 0

    # Map to focus category
    focus_cat = DEATH_TO_FOCUS.get(top_cat, TacticalFocusCategory.POSITIONING_DISCIPLINE)
    focus_statement = FOCUS_STATEMENTS.get(focus_cat, "Improve your tactical fundamentals.")
    practice = FOCUS_PRACTICE.get(focus_cat, "Review your VOD and identify one repeating mistake.")

    # Calculate avg per match to set target
    avg_per_match = round(top_count / len(recent_matches), 1)
    target_count = max(1, round(avg_per_match * 0.6))

    reason = (
        f"{DEATH_LABELS[top_cat]} caused {top_count} deaths ({pct}%) "
        f"across your last {len(recent_matches)} matches "
        f"(avg {avg_per_match} per match)."
    )
    target_metric = (
        f"Reduce {DEATH_LABELS[top_cat].lower()} deaths to fewer than "
        f"{target_count} per match this week."
    )

    today = date.today()
    week_start = today - timedelta(days=today.weekday())
    week_end = week_start + timedelta(days=6)

    return WeeklyFocusOut(
        id=uuid.uuid4(),
        week_start=week_start,
        week_end=week_end,
        focus_category=focus_cat,
        focus_statement=focus_statement,
        reason=reason,
        target_metric=target_metric,
        practice_instruction=practice,
        created_at=date.today(),  # type: ignore
    )


def save_weekly_focus(db: Session, focus: WeeklyFocusOut) -> WeeklyFocus:
    """Persist the weekly focus to database."""
    record = WeeklyFocus(
        week_start=focus.week_start,
        week_end=focus.week_end,
        focus_category=focus.focus_category,
        focus_statement=focus.focus_statement,
        reason=focus.reason,
        target_metric=focus.target_metric,
        practice_instruction=focus.practice_instruction,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def get_focus_history(db: Session, limit: int = 10) -> list:
    return (
        db.query(WeeklyFocus)
        .order_by(WeeklyFocus.week_start.desc())
        .limit(limit)
        .all()
    )
