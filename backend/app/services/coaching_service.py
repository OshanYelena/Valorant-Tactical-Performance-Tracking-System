"""
Coaching Service

Handles:
- Coaching phase CRUD and seed data
- Training routine CRUD
- Training task CRUD
- Weekly training plan CRUD
- Tactical concept seed + retrieval
- Mistake-to-training recommendation logic
"""
from sqlalchemy.orm import Session
from datetime import date, timedelta
from typing import List, Optional
from uuid import UUID

from app.models.coaching import CoachingPhase, TrainingRoutine, TrainingTask, WeeklyTrainingPlan, TacticalConcept
from app.models.analysis import DeathBreakdown
from app.models.match import Match
from app.schemas.coaching import (
    CoachingPhaseUpdate, TrainingRoutineCreate, TrainingRoutineUpdate,
    TrainingTaskCreate, TrainingTaskUpdate,
    WeeklyTrainingPlanCreate, WeeklyTrainingPlanUpdate, TrainingRecommendation,
)
from app.core.enums import PhaseStatus, TaskStatus, MISTAKE_TO_TRAINING, DeathCategory
from app.services.insight_engine import DEATH_LABELS

# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------

PHASE_SEED = [
    {
        "phase_number": 0,
        "name": "Baseline Diagnosis",
        "description": "Identify your current level, repeated mistakes, role understanding, and core weaknesses before structured training begins.",
        "focus_areas": [
            "Why am I dying?",
            "What is my most common tactical mistake?",
            "Is my weakness mechanical, tactical, mental, or role-based?",
            "Which maps and agents expose my weaknesses most?",
        ],
        "required_activities": [
            "Record at least 5 match reviews",
            "Track all death reasons across those matches",
            "Identify top 3 mistake categories",
            "Identify comfort agents and maps",
            "Establish baseline ACS, KDA, win rate, and death profile",
        ],
        "completion_criteria": [
            "At least 5 reviewed matches exist",
            "System identifies top 3 recurring mistakes",
            "You have a clear first training focus",
        ],
        "status": PhaseStatus.ACTIVE,
    },
    {
        "phase_number": 1,
        "name": "Mechanical Foundation",
        "description": "Build basic mechanical reliability so tactical decisions are not ruined by poor aim, movement, or crosshair placement.",
        "focus_areas": [
            "Crosshair placement",
            "Angle clearing",
            "Movement discipline",
            "Recoil control",
            "First-bullet accuracy",
            "Calm shooting",
            "Basic aim confidence",
        ],
        "required_activities": [
            "5 min crosshair placement warmup daily",
            "10 min range bots / strafing bots",
            "10 min deathmatch with crosshair discipline only",
            "1 match focus: do not crouch-panic spray",
        ],
        "completion_criteria": [
            "Bad aim positioning deaths decrease over recent matches",
            "Panic spray notes decrease",
            "You can maintain crosshair at head level consistently",
        ],
        "status": PhaseStatus.LOCKED,
    },
    {
        "phase_number": 2,
        "name": "Sova Role Mastery",
        "description": "Develop strong Sova fundamentals: information gathering, safe utility usage, team support, and setup creation.",
        "focus_areas": [
            "Recon Bolt purpose",
            "Drone timing",
            "Shock Dart value",
            "Owl Drone pathing",
            "Safe utility usage",
            "Playing behind duelists",
            "Info-to-action conversion",
        ],
        "required_activities": [
            "10 min Sova lineup or recon practice",
            "10 min drone pathing review on one map",
            "1 match focus: use drone before team entry",
            "1 match focus: never pull utility while exposed",
        ],
        "completion_criteria": [
            "Unsafe utility deaths decrease",
            "You consistently record useful info rounds",
            "Sova utility has clear purpose in reviewed games",
        ],
        "status": PhaseStatus.LOCKED,
    },
    {
        "phase_number": 3,
        "name": "Tactical Decision-Making — OODA",
        "description": "Train yourself to think during rounds using the OODA loop: Observe → Orient → Decide → Act.",
        "focus_areas": [
            "Information before action",
            "Angle isolation",
            "Timing discipline",
            "Decision checkpoints",
            "Avoiding autopilot",
            "Reading enemy pressure",
            "Choosing when to fight, wait, rotate, or use utility",
        ],
        "required_activities": [
            "Review 3 deaths and identify which OODA step failed",
            "Before each ranked match, choose one decision rule",
            "During match: ask 'What information do I have before I act?'",
            "After match: record one good decision and one rushed decision",
        ],
        "completion_criteria": [
            "You can classify deaths by OODA failure step",
            "Rushed decisions decrease",
            "You show better patience and info-based action",
        ],
        "status": PhaseStatus.LOCKED,
    },
    {
        "phase_number": 4,
        "name": "Sova IGL Thinking",
        "description": "Think like an Initiator/IGL hybrid: read the round, guide teammates, and turn information into team decisions.",
        "focus_areas": [
            "Calling enemy locations",
            "Suggesting rotations",
            "Timing utility with team entry",
            "Reading defensive setups",
            "Reading attacker pressure",
            "Coordinating retakes",
            "Tracking enemy patterns",
        ],
        "required_activities": [
            "Before each round, predict enemy setup or pressure",
            "Give one useful info call per round via voice/text",
            "After death, continue providing useful information",
            "After match: record one good call and one missed call",
        ],
        "completion_criteria": [
            "You consistently give useful information to teammates",
            "You start predicting enemy behavior",
            "Teamplay and isolated death mistakes decrease",
        ],
        "status": PhaseStatus.LOCKED,
    },
    {
        "phase_number": 5,
        "name": "VOD Review & Pattern Correction",
        "description": "Build disciplined review ability so mistakes are not just noticed, but corrected over time.",
        "focus_areas": [
            "Death review",
            "Round turning point analysis",
            "Mistake pattern detection",
            "Map-specific weaknesses",
            "Agent-specific weaknesses",
            "Comparing intended decision vs actual decision",
        ],
        "required_activities": [
            "Review 3 key deaths from one match per session",
            "Review one good round and one thrown round",
            "Identify the repeated mistake of the day",
            "Write the correction rule for the next session",
            "Once per week: review top 3 recurring mistakes",
        ],
        "completion_criteria": [
            "You complete regular post-match reviews",
            "You can explain repeated mistakes clearly",
            "Mistake categories show measurable reduction",
        ],
        "status": PhaseStatus.LOCKED,
    },
    {
        "phase_number": 6,
        "name": "Ranked Climb System",
        "description": "Convert improved mechanics, role mastery, tactical thinking, and review discipline into consistent ranked progression.",
        "focus_areas": [
            "Ranked session planning",
            "Avoiding tilt queueing",
            "Pre-match readiness",
            "Post-loss control",
            "Map/agent confidence",
            "Weekly improvement targets",
            "Performance consistency",
        ],
        "required_activities": [
            "Do not queue ranked when tired or tilted",
            "Stop after 2 heavy losses unless review is completed",
            "Play with one tactical focus per session",
            "Review at least one match after every ranked block",
            "Track whether losses were caused by controllable mistakes",
        ],
        "completion_criteria": [
            "This phase is ongoing — the goal is continuous ranked improvement",
        ],
        "status": PhaseStatus.LOCKED,
    },
]

CONCEPT_SEED = [
    {
        "name": "OODA Loop",
        "phase": "Phase 3",
        "explanation": "A decision-making cycle: Observe (collect information), Orient (understand the situation), Decide (choose an action), Act (execute it). Each step must happen before the next.",
        "example": "Before entering A site: Observe — drone shows 2 enemies mid. Orient — they are likely rotating right. Decide — wait for them to commit. Act — enter after they pass.",
        "related_mistakes": ["LACK_OF_INFORMATION", "POOR_TIMING", "OVEREXPOSURE"],
        "practice_task": "After each death, write which OODA step failed: Observe, Orient, Decide, or Act.",
    },
    {
        "name": "Angle Isolation",
        "phase": "Phase 1",
        "explanation": "Only expose yourself to one angle at a time. Never move through a space where two enemies can see you simultaneously from different directions.",
        "example": "Entering Haven A main: clear long first, then short — never peek both at the same time from the same position.",
        "related_mistakes": ["OVEREXPOSURE", "BAD_POSITIONING"],
        "practice_task": "Before every peek, name one angle you are clearing. If you can't, don't peek.",
    },
    {
        "name": "Information Advantage",
        "phase": "Phase 2",
        "explanation": "Act only when you have more information than the enemy. As Sova, your job is to create information advantage before your team commits.",
        "example": "Do not push B site until drone has confirmed at least 2 enemy positions. Enter after drone, not before.",
        "related_mistakes": ["LACK_OF_INFORMATION", "UNSAFE_UTILITY_USAGE"],
        "practice_task": "Before every site enter, list the enemy info you have. If the list is empty — gather info first.",
    },
    {
        "name": "Utility Safety",
        "phase": "Phase 2",
        "explanation": "Utility usage is only valuable if you survive to benefit from it. Never use utility while exposed — reposition to hard cover first.",
        "example": "Do not fly a drone in open mid. Move to a covered position, then deploy. Enemies can instantly punish open-space utility.",
        "related_mistakes": ["UNSAFE_UTILITY_USAGE"],
        "practice_task": "Before using any utility: are you in hard cover? If not, reposition first.",
    },
    {
        "name": "Trade Setup",
        "phase": "Phase 4",
        "explanation": "Every time you peek or enter a fight, a teammate should be in position to immediately kill the enemy if you die. Fights without a trade partner waste your economy and team's advantage.",
        "example": "Do not solo peek mid on Ascent. Have a teammate watching from B lobby to instantly trade if you get tagged.",
        "related_mistakes": ["ISOLATED_FIGHT", "TEAMPLAY_ERROR"],
        "practice_task": "Before every peek, identify one teammate who can trade you. If none exists — wait.",
    },
    {
        "name": "Tilt Control",
        "phase": "Phase 6",
        "explanation": "Tilt is when emotional frustration overrides tactical thinking. Tilted players make worse decisions, peek recklessly, and ignore their focus. Recognizing tilt and stopping is a skill.",
        "example": "After two consecutive deaths from ego peeks, recognize the pattern. Take 60 seconds, breathe, and reset your tactical focus for the next round.",
        "related_mistakes": ["PANIC_OR_MENTAL_ERROR", "OVEREXPOSURE"],
        "practice_task": "If you die from the same mistake twice in a row, say the mistake out loud before the next round.",
    },
    {
        "name": "Retake Discipline",
        "phase": "Phase 4",
        "explanation": "A retake is only worth attempting if you have enough utility, information, and numbers to succeed. Gambling a retake with no info wastes the economy advantage of a lost site.",
        "example": "Enemy plants B. You have Sova ult. Use recon to locate planters, coordinate with 2 teammates, then retake together — not one by one.",
        "related_mistakes": ["LACK_OF_INFORMATION", "ISOLATED_FIGHT"],
        "practice_task": "On every retake attempt, say the enemy position before entering the site.",
    },
    {
        "name": "Map Control",
        "phase": "Phase 3",
        "explanation": "Map control means occupying key areas to limit enemy information and rotation options. Losing map control forces reactive play. Sova creates map control through information, not presence.",
        "example": "On Bind, Sova drones mid to contest control without physically being there. This delays enemy rotation and forces them to play around the drone.",
        "related_mistakes": ["LACK_OF_INFORMATION", "POOR_TIMING"],
        "practice_task": "Identify one map control objective per round before it starts. Execute it in the first 30 seconds.",
    },
]


# ---------------------------------------------------------------------------
# Seed functions
# ---------------------------------------------------------------------------

def seed_coaching_phases(db: Session) -> None:
    if db.query(CoachingPhase).count() > 0:
        return
    for data in PHASE_SEED:
        phase = CoachingPhase(**data)
        db.add(phase)
    db.commit()


def seed_tactical_concepts(db: Session) -> None:
    if db.query(TacticalConcept).count() > 0:
        return
    for data in CONCEPT_SEED:
        concept = TacticalConcept(**data)
        db.add(concept)
    db.commit()


# ---------------------------------------------------------------------------
# Coaching Phase
# ---------------------------------------------------------------------------

def get_all_phases(db: Session) -> List[CoachingPhase]:
    return db.query(CoachingPhase).order_by(CoachingPhase.phase_number).all()


def get_current_phase(db: Session) -> Optional[CoachingPhase]:
    return (
        db.query(CoachingPhase)
        .filter(CoachingPhase.status == PhaseStatus.ACTIVE)
        .order_by(CoachingPhase.phase_number)
        .first()
    )


def update_phase_status(db: Session, phase_id: UUID, data: CoachingPhaseUpdate) -> Optional[CoachingPhase]:
    phase = db.query(CoachingPhase).filter(CoachingPhase.id == phase_id).first()
    if not phase:
        return None
    if data.status:
        phase.status = data.status
    db.commit()
    db.refresh(phase)
    return phase


def complete_phase(db: Session, phase_id: UUID) -> Optional[CoachingPhase]:
    phase = db.query(CoachingPhase).filter(CoachingPhase.id == phase_id).first()
    if not phase:
        return None
    phase.status = PhaseStatus.COMPLETED
    # Unlock next phase
    next_phase = (
        db.query(CoachingPhase)
        .filter(CoachingPhase.phase_number == phase.phase_number + 1)
        .first()
    )
    if next_phase and next_phase.status == PhaseStatus.LOCKED:
        next_phase.status = PhaseStatus.ACTIVE
    db.commit()
    db.refresh(phase)
    return phase


# ---------------------------------------------------------------------------
# Training Routine
# ---------------------------------------------------------------------------

def create_routine(db: Session, data: TrainingRoutineCreate) -> TrainingRoutine:
    routine = TrainingRoutine(
        date=data.date,
        phase_id=data.phase_id,
        routine_type=data.routine_type,
        title=data.title,
        estimated_minutes=data.estimated_minutes,
        notes=data.notes,
    )
    db.add(routine)
    db.flush()
    for task_data in data.tasks:
        task = TrainingTask(routine_id=routine.id, **task_data.model_dump())
        db.add(task)
    db.commit()
    db.refresh(routine)
    return routine


def get_routine(db: Session, routine_id: UUID) -> Optional[TrainingRoutine]:
    return db.query(TrainingRoutine).filter(TrainingRoutine.id == routine_id).first()


def get_routines_by_date(db: Session, target_date: date) -> List[TrainingRoutine]:
    return db.query(TrainingRoutine).filter(TrainingRoutine.date == target_date).all()


def get_routines_by_range(db: Session, start: date, end: date) -> List[TrainingRoutine]:
    return (
        db.query(TrainingRoutine)
        .filter(TrainingRoutine.date >= start, TrainingRoutine.date <= end)
        .order_by(TrainingRoutine.date.desc())
        .all()
    )


def update_routine(db: Session, routine_id: UUID, data: TrainingRoutineUpdate) -> Optional[TrainingRoutine]:
    routine = get_routine(db, routine_id)
    if not routine:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(routine, field, value)
    db.commit()
    db.refresh(routine)
    return routine


def delete_routine(db: Session, routine_id: UUID) -> bool:
    routine = get_routine(db, routine_id)
    if not routine:
        return False
    db.delete(routine)
    db.commit()
    return True


# ---------------------------------------------------------------------------
# Training Task
# ---------------------------------------------------------------------------

def add_task_to_routine(db: Session, routine_id: UUID, data: TrainingTaskCreate) -> TrainingTask:
    task = TrainingTask(routine_id=routine_id, **data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task_id: UUID, data: TrainingTaskUpdate) -> Optional[TrainingTask]:
    task = db.query(TrainingTask).filter(TrainingTask.id == task_id).first()
    if not task:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


# ---------------------------------------------------------------------------
# Weekly Training Plan
# ---------------------------------------------------------------------------

def create_weekly_plan(db: Session, data: WeeklyTrainingPlanCreate) -> WeeklyTrainingPlan:
    plan = WeeklyTrainingPlan(**data.model_dump())
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


def get_current_weekly_plan(db: Session) -> Optional[WeeklyTrainingPlan]:
    from app.core.enums import PlanStatus
    today = date.today()
    return (
        db.query(WeeklyTrainingPlan)
        .filter(WeeklyTrainingPlan.week_start <= today, WeeklyTrainingPlan.week_end >= today)
        .order_by(WeeklyTrainingPlan.created_at.desc())
        .first()
    )


def get_all_weekly_plans(db: Session) -> List[WeeklyTrainingPlan]:
    return db.query(WeeklyTrainingPlan).order_by(WeeklyTrainingPlan.week_start.desc()).all()


def update_weekly_plan(db: Session, plan_id: UUID, data: WeeklyTrainingPlanUpdate) -> Optional[WeeklyTrainingPlan]:
    plan = db.query(WeeklyTrainingPlan).filter(WeeklyTrainingPlan.id == plan_id).first()
    if not plan:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(plan, field, value)
    db.commit()
    db.refresh(plan)
    return plan


def generate_weekly_plan_from_mistakes(db: Session) -> WeeklyTrainingPlanCreate:
    """Auto-generate a weekly training plan based on current top mistakes."""
    today = date.today()
    week_start = today - timedelta(days=today.weekday())
    week_end = week_start + timedelta(days=6)

    recent_matches = db.query(Match).order_by(Match.date.desc()).limit(5).all()
    cat_counts: dict = {}
    for m in recent_matches:
        for bd in m.death_breakdowns:
            cat_counts[bd.category.value] = cat_counts.get(bd.category.value, 0) + bd.count

    top_mistake = max(cat_counts, key=cat_counts.get) if cat_counts else "OVEREXPOSURE"
    training_info = MISTAKE_TO_TRAINING.get(top_mistake, MISTAKE_TO_TRAINING["OVEREXPOSURE"])
    label = DEATH_LABELS.get(DeathCategory(top_mistake), top_mistake)

    current_phase = get_current_phase(db)
    phase_name = f"Phase {current_phase.phase_number}: {current_phase.name}" if current_phase else "Phase 0: Baseline Diagnosis"

    day_plans = {
        "monday_plan": f"Aim warmup + {training_info['tasks'][0]}",
        "tuesday_plan": f"Sova utility safety routine + {training_info['tasks'][1] if len(training_info['tasks']) > 1 else training_info['tasks'][0]}",
        "wednesday_plan": f"OODA death review — classify 3 deaths by failure step",
        "thursday_plan": f"Ranked block — focus: '{label.lower()} reduction'",
        "friday_plan": f"VOD review — review one good round and one thrown round",
        "saturday_plan": f"Map-specific Sova practice + {training_info['tasks'][2] if len(training_info['tasks']) > 2 else training_info['tasks'][0]}",
        "sunday_plan": "Weekly review — check death trend, update focus for next week",
    }

    return WeeklyTrainingPlanCreate(
        week_start=week_start,
        week_end=week_end,
        main_focus=f"{label} Reduction",
        phase_focus=phase_name,
        target_metric=f"Reduce {label.lower()} deaths below 3 per match this week.",
        **day_plans,
    )


# ---------------------------------------------------------------------------
# Tactical Concepts
# ---------------------------------------------------------------------------

def get_all_concepts(db: Session) -> List[TacticalConcept]:
    return db.query(TacticalConcept).order_by(TacticalConcept.name).all()


def get_concept(db: Session, concept_id: UUID) -> Optional[TacticalConcept]:
    return db.query(TacticalConcept).filter(TacticalConcept.id == concept_id).first()


# ---------------------------------------------------------------------------
# Mistake-to-Training Recommendations
# ---------------------------------------------------------------------------

def get_recommendations(db: Session, match_count: int = 5) -> List[TrainingRecommendation]:
    recent = db.query(Match).order_by(Match.date.desc()).limit(match_count).all()
    cat_counts: dict = {}
    for m in recent:
        for bd in m.death_breakdowns:
            cat_counts[bd.category.value] = cat_counts.get(bd.category.value, 0) + bd.count

    if not cat_counts:
        return []

    top_cats = sorted(cat_counts.keys(), key=lambda k: cat_counts[k], reverse=True)[:3]

    results = []
    for cat_key in top_cats:
        info = MISTAKE_TO_TRAINING.get(cat_key)
        if not info:
            continue
        try:
            cat_enum = DeathCategory(cat_key)
            label = DEATH_LABELS.get(cat_enum, cat_key)
        except ValueError:
            label = cat_key
        results.append(TrainingRecommendation(
            mistake_category=cat_key,
            mistake_label=label,
            recommended_category=info["category"].value,
            tasks=info["tasks"],
        ))
    return results
