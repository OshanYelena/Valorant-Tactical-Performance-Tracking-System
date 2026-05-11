"""
Insight Engine — V1 deterministic rule-based tactical analysis.

Rules implemented:
1. Most common death reason across all matches
2. Recent mistake spike (last 3 vs previous 3)
3. Map-specific weakness
4. Agent-specific weakness
5. Improvement detection (category decreasing over time)
"""
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
from collections import defaultdict

from app.models.match import Match
from app.models.analysis import DeathBreakdown
from app.schemas.analysis import InsightOut, DeathCategoryTotal, DashboardSummary, AnalyticsTrends, TrendPoint, MistakeTrend, MapBreakdown, AgentBreakdown
from app.core.enums import DeathCategory, InsightType, MatchResult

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


def _get_death_totals(matches: List[Match]) -> Dict[DeathCategory, int]:
    totals: Dict[DeathCategory, int] = defaultdict(int)
    for match in matches:
        for bd in match.death_breakdowns:
            totals[bd.category] += bd.count
    return totals


def get_dashboard_summary(db: Session) -> DashboardSummary:
    matches = db.query(Match).order_by(Match.date.desc()).all()
    if not matches:
        return DashboardSummary(
            total_matches=0, wins=0, losses=0, draws=0, win_rate=0.0,
            avg_acs=0.0, avg_kd=0.0, avg_deaths=0.0, total_deaths_analyzed=0,
            most_common_death_reason=None, top_3_mistakes=[],
            best_map=None, worst_map=None, best_agent=None, worst_agent=None,
            review_completion_rate=0.0,
        )

    total = len(matches)
    wins = sum(1 for m in matches if m.result == MatchResult.WIN)
    losses = sum(1 for m in matches if m.result == MatchResult.LOSS)
    draws = sum(1 for m in matches if m.result == MatchResult.DRAW)
    avg_acs = round(sum(m.acs for m in matches) / total, 1)
    avg_kd = round(sum(m.kills / max(m.deaths, 1) for m in matches) / total, 2)
    avg_deaths = round(sum(m.deaths for m in matches) / total, 1)

    death_totals = _get_death_totals(matches)
    total_deaths = sum(death_totals.values())

    sorted_cats = sorted(death_totals.items(), key=lambda x: x[1], reverse=True)
    most_common = sorted_cats[0][0] if sorted_cats else None

    top_3 = [
        DeathCategoryTotal(
            category=cat,
            label=DEATH_LABELS.get(cat, cat.value),
            total=count,
            percentage=round(count / total_deaths * 100, 1) if total_deaths else 0.0,
        )
        for cat, count in sorted_cats[:3]
        if count > 0
    ]

    # Map analysis
    map_wins: Dict[str, List[bool]] = defaultdict(list)
    map_deaths: Dict[str, List[int]] = defaultdict(list)
    for m in matches:
        map_wins[m.map].append(m.result == MatchResult.WIN)
        map_deaths[m.map].append(m.deaths)

    map_wr = {map_: sum(wins_) / len(wins_) for map_, wins_ in map_wins.items()}
    best_map = max(map_wr, key=map_wr.get) if map_wr else None
    worst_map = min(map_wr, key=map_wr.get) if map_wr else None

    # Agent analysis
    agent_wins: Dict[str, List[bool]] = defaultdict(list)
    for m in matches:
        agent_wins[m.agent].append(m.result == MatchResult.WIN)

    agent_wr = {agent: sum(w) / len(w) for agent, w in agent_wins.items()}
    best_agent = max(agent_wr, key=agent_wr.get) if agent_wr else None
    worst_agent = min(agent_wr, key=agent_wr.get) if agent_wr else None

    from app.core.enums import ReviewStatus
    reviewed = sum(1 for m in matches if m.review_status == ReviewStatus.FULLY_REVIEWED)
    review_rate = round(reviewed / total * 100, 1) if total else 0.0

    return DashboardSummary(
        total_matches=total, wins=wins, losses=losses, draws=draws,
        win_rate=round(wins / total * 100, 1),
        avg_acs=avg_acs, avg_kd=avg_kd, avg_deaths=avg_deaths,
        total_deaths_analyzed=total_deaths,
        most_common_death_reason=most_common,
        top_3_mistakes=top_3,
        best_map=best_map, worst_map=worst_map,
        best_agent=best_agent, worst_agent=worst_agent,
        review_completion_rate=review_rate,
    )


def get_insights(db: Session) -> List[dict]:
    matches = db.query(Match).order_by(Match.date.asc()).all()
    if len(matches) < 2:
        return []

    insights = []
    all_totals = _get_death_totals(matches)
    total_deaths = sum(all_totals.values())

    # Rule 1: Most common death reason
    if all_totals:
        top_cat = max(all_totals, key=all_totals.get)
        pct = round(all_totals[top_cat] / total_deaths * 100, 1) if total_deaths else 0
        insights.append({
            "insight_type": InsightType.RECURRING_MISTAKE,
            "message": f"{DEATH_LABELS[top_cat]} is your most common death reason, causing {pct}% of all analyzed deaths.",
            "evidence": {
                "category": top_cat.value,
                "count": all_totals[top_cat],
                "percentage": pct,
                "matches_analyzed": len(matches),
            }
        })

    # Rule 2: Recent spike (last 3 vs previous 3)
    if len(matches) >= 6:
        recent = matches[-3:]
        previous = matches[-6:-3]
        recent_totals = _get_death_totals(recent)
        prev_totals = _get_death_totals(previous)
        for cat in DeathCategory:
            r, p = recent_totals.get(cat, 0), prev_totals.get(cat, 0)
            if p > 0 and r > p * 1.5:
                insights.append({
                    "insight_type": InsightType.MISTAKE_SPIKE,
                    "message": f"{DEATH_LABELS[cat]} deaths spiked recently — {p} in previous 3 matches vs {r} in last 3.",
                    "evidence": {"category": cat.value, "previous": p, "recent": r}
                })
            elif p > 0 and r < p * 0.6:
                insights.append({
                    "insight_type": InsightType.IMPROVEMENT_DETECTED,
                    "message": f"Your {DEATH_LABELS[cat].lower()} deaths decreased — down from {p} to {r} in the last 3 matches.",
                    "evidence": {"category": cat.value, "previous": p, "recent": r}
                })

    # Rule 3: Map weakness
    map_deaths: Dict[str, int] = defaultdict(int)
    map_count: Dict[str, int] = defaultdict(int)
    for m in matches:
        map_deaths[m.map] += m.deaths
        map_count[m.map] += 1

    if map_count:
        worst_map = max(map_count.keys(), key=lambda x: map_deaths[x] / map_count[x])
        avg = round(map_deaths[worst_map] / map_count[worst_map], 1)
        insights.append({
            "insight_type": InsightType.MAP_WEAKNESS,
            "message": f"You average the most deaths on {worst_map} ({avg} per match).",
            "evidence": {"map": worst_map, "avg_deaths": avg, "matches": map_count[worst_map]}
        })

    # Rule 4: Agent weakness
    agent_mistakes: Dict[str, Dict[DeathCategory, int]] = defaultdict(lambda: defaultdict(int))
    agent_count: Dict[str, int] = defaultdict(int)
    for m in matches:
        agent_count[m.agent] += 1
        for bd in m.death_breakdowns:
            agent_mistakes[m.agent][bd.category] += bd.count

    for agent, cat_totals in agent_mistakes.items():
        if not cat_totals:
            continue
        top = max(cat_totals, key=cat_totals.get)
        if cat_totals[top] >= 3:
            insights.append({
                "insight_type": InsightType.AGENT_WEAKNESS,
                "message": f"As {agent}, your most repeated mistake is {DEATH_LABELS[top].lower()} ({cat_totals[top]} deaths across {agent_count[agent]} matches).",
                "evidence": {"agent": agent, "category": top.value, "count": cat_totals[top]}
            })

    return insights[:8]


def get_analytics_trends(db: Session) -> AnalyticsTrends:
    matches = db.query(Match).order_by(Match.date.asc()).all()

    acs_trend = [TrendPoint(date=m.date, value=m.acs, label=f"{m.map} {m.result.value}") for m in matches]
    deaths_trend = [TrendPoint(date=m.date, value=m.deaths, label=f"{m.map}") for m in matches]
    win_loss_trend = [TrendPoint(date=m.date, value=1 if m.result == MatchResult.WIN else 0, label=m.result.value) for m in matches]

    cat_points: Dict[DeathCategory, List[TrendPoint]] = {cat: [] for cat in DeathCategory}
    for m in matches:
        cat_counts = {bd.category: bd.count for bd in m.death_breakdowns}
        for cat in DeathCategory:
            cat_points[cat].append(TrendPoint(date=m.date, value=cat_counts.get(cat, 0)))

    mistake_trends = [
        MistakeTrend(category=cat, label=DEATH_LABELS[cat], points=points)
        for cat, points in cat_points.items()
        if any(p.value > 0 for p in points)
    ]

    return AnalyticsTrends(
        acs_trend=acs_trend,
        deaths_trend=deaths_trend,
        win_loss_trend=win_loss_trend,
        mistake_trends=mistake_trends,
    )


def get_map_breakdown(db: Session) -> List[MapBreakdown]:
    matches = db.query(Match).all()
    map_data: Dict[str, dict] = defaultdict(lambda: {"matches": [], "deaths_by_cat": defaultdict(int)})

    for m in matches:
        map_data[m.map]["matches"].append(m)
        for bd in m.death_breakdowns:
            map_data[m.map]["deaths_by_cat"][bd.category] += bd.count

    result = []
    for map_name, data in map_data.items():
        ms = data["matches"]
        wins = sum(1 for m in ms if m.result == MatchResult.WIN)
        losses = sum(1 for m in ms if m.result == MatchResult.LOSS)
        avg_acs = round(sum(m.acs for m in ms) / len(ms), 1)
        avg_deaths = round(sum(m.deaths for m in ms) / len(ms), 1)
        cats = data["deaths_by_cat"]
        top_mistake = max(cats, key=cats.get) if cats else None
        result.append(MapBreakdown(
            map=map_name, total_matches=len(ms), wins=wins, losses=losses,
            avg_acs=avg_acs, avg_deaths=avg_deaths, top_mistake=top_mistake
        ))

    return sorted(result, key=lambda x: x.total_matches, reverse=True)


def get_agent_breakdown(db: Session) -> List[AgentBreakdown]:
    matches = db.query(Match).all()
    agent_data: Dict[str, dict] = defaultdict(lambda: {"matches": [], "deaths_by_cat": defaultdict(int)})

    for m in matches:
        agent_data[m.agent]["matches"].append(m)
        for bd in m.death_breakdowns:
            agent_data[m.agent]["deaths_by_cat"][bd.category] += bd.count

    result = []
    for agent, data in agent_data.items():
        ms = data["matches"]
        wins = sum(1 for m in ms if m.result == MatchResult.WIN)
        avg_acs = round(sum(m.acs for m in ms) / len(ms), 1)
        avg_deaths = round(sum(m.deaths for m in ms) / len(ms), 1)
        cats = data["deaths_by_cat"]
        top_mistake = max(cats, key=cats.get) if cats else None
        result.append(AgentBreakdown(
            agent=agent, total_matches=len(ms), wins=wins,
            avg_acs=avg_acs, avg_deaths=avg_deaths, top_mistake=top_mistake
        ))

    return sorted(result, key=lambda x: x.total_matches, reverse=True)
