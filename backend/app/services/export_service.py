import csv
import json
import io
from sqlalchemy.orm import Session
from app.models.match import Match
from app.core.enums import DeathCategory


DEATH_CATS = [cat for cat in DeathCategory]


def export_csv(db: Session) -> str:
    matches = db.query(Match).order_by(Match.date.desc()).all()
    output = io.StringIO()

    headers = [
        "id", "date", "map", "agent", "role", "game_mode", "result",
        "team_score", "enemy_score", "acs", "kills", "deaths", "assists",
        "rank", "side_started", "queue_type", "warmup_completed",
        "review_status", "match_notes", "good_round_note",
        "thrown_round_note", "repeat_mistake_note",
    ] + [cat.value for cat in DEATH_CATS]

    writer = csv.DictWriter(output, fieldnames=headers)
    writer.writeheader()

    for m in matches:
        death_map = {bd.category.value: bd.count for bd in m.death_breakdowns}
        row = {
            "id": str(m.id),
            "date": str(m.date),
            "map": m.map,
            "agent": m.agent,
            "role": m.role,
            "game_mode": m.game_mode,
            "result": m.result.value,
            "team_score": m.team_score,
            "enemy_score": m.enemy_score,
            "acs": m.acs,
            "kills": m.kills,
            "deaths": m.deaths,
            "assists": m.assists,
            "rank": m.rank or "",
            "side_started": m.side_started or "",
            "queue_type": m.queue_type or "",
            "warmup_completed": m.warmup_completed,
            "review_status": m.review_status.value,
            "match_notes": m.match_notes or "",
            "good_round_note": m.good_round_note or "",
            "thrown_round_note": m.thrown_round_note or "",
            "repeat_mistake_note": m.repeat_mistake_note or "",
        }
        for cat in DEATH_CATS:
            row[cat.value] = death_map.get(cat.value, 0)
        writer.writerow(row)

    return output.getvalue()


def export_json(db: Session) -> list:
    matches = db.query(Match).order_by(Match.date.desc()).all()
    result = []

    for m in matches:
        death_breakdown = [
            {"category": bd.category.value, "reason": bd.reason, "count": bd.count, "notes": bd.notes}
            for bd in m.death_breakdowns
        ]
        round_reviews = [
            {
                "round_number": rr.round_number,
                "side": rr.side.value if rr.side else None,
                "round_outcome": rr.round_outcome.value if rr.round_outcome else None,
                "personal_outcome": rr.personal_outcome.value if rr.personal_outcome else None,
                "mistake_category": rr.mistake_category.value if rr.mistake_category else None,
                "what_happened": rr.what_happened,
                "key_decision": rr.key_decision,
                "correct_alternative": rr.correct_alternative,
                "lesson": rr.lesson,
            }
            for rr in m.round_reviews
        ]
        result.append({
            "id": str(m.id),
            "date": str(m.date),
            "map": m.map,
            "agent": m.agent,
            "role": m.role,
            "game_mode": m.game_mode,
            "result": m.result.value,
            "team_score": m.team_score,
            "enemy_score": m.enemy_score,
            "acs": m.acs,
            "kills": m.kills,
            "deaths": m.deaths,
            "assists": m.assists,
            "rank": m.rank,
            "side_started": m.side_started,
            "review_status": m.review_status.value,
            "match_notes": m.match_notes,
            "good_round_note": m.good_round_note,
            "thrown_round_note": m.thrown_round_note,
            "repeat_mistake_note": m.repeat_mistake_note,
            "death_breakdown": death_breakdown,
            "round_reviews": round_reviews,
        })

    return result
