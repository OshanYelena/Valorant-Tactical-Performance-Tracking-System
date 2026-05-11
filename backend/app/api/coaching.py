from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from uuid import UUID

from app.core.database import get_db
from app.schemas.coaching import (
    CoachingPhaseOut, CoachingPhaseUpdate,
    TrainingRoutineCreate, TrainingRoutineUpdate, TrainingRoutineOut,
    TrainingTaskCreate, TrainingTaskUpdate, TrainingTaskOut,
    WeeklyTrainingPlanCreate, WeeklyTrainingPlanUpdate, WeeklyTrainingPlanOut,
    TacticalConceptOut, TrainingRecommendation,
)
from app.services import coaching_service

coaching_router = APIRouter(prefix="/coaching", tags=["coaching"])
training_router = APIRouter(prefix="/training", tags=["training"])


# ---------------------------------------------------------------------------
# Coaching Phase Routes
# ---------------------------------------------------------------------------

@coaching_router.get("/phases", response_model=List[CoachingPhaseOut])
def get_phases(db: Session = Depends(get_db)):
    return coaching_service.get_all_phases(db)


@coaching_router.get("/phases/current", response_model=CoachingPhaseOut | None)
def get_current_phase(db: Session = Depends(get_db)):
    return coaching_service.get_current_phase(db)


@coaching_router.patch("/phases/{phase_id}", response_model=CoachingPhaseOut)
def update_phase(phase_id: UUID, data: CoachingPhaseUpdate, db: Session = Depends(get_db)):
    phase = coaching_service.update_phase_status(db, phase_id, data)
    if not phase:
        raise HTTPException(status_code=404, detail="Phase not found")
    return phase


@coaching_router.post("/phases/{phase_id}/complete", response_model=CoachingPhaseOut)
def complete_phase(phase_id: UUID, db: Session = Depends(get_db)):
    phase = coaching_service.complete_phase(db, phase_id)
    if not phase:
        raise HTTPException(status_code=404, detail="Phase not found")
    return phase


# ---------------------------------------------------------------------------
# Training Routine Routes
# ---------------------------------------------------------------------------

@training_router.post("/routines", response_model=TrainingRoutineOut, status_code=201)
def create_routine(data: TrainingRoutineCreate, db: Session = Depends(get_db)):
    return coaching_service.create_routine(db, data)


@training_router.get("/routines/today", response_model=List[TrainingRoutineOut])
def get_today_routines(db: Session = Depends(get_db)):
    return coaching_service.get_routines_by_date(db, date.today())


@training_router.get("/routines", response_model=List[TrainingRoutineOut])
def get_routines(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
):
    if start_date and end_date:
        return coaching_service.get_routines_by_range(db, start_date, end_date)
    from datetime import timedelta
    today = date.today()
    return coaching_service.get_routines_by_range(db, today - timedelta(days=30), today)


@training_router.get("/routines/{routine_id}", response_model=TrainingRoutineOut)
def get_routine(routine_id: UUID, db: Session = Depends(get_db)):
    routine = coaching_service.get_routine(db, routine_id)
    if not routine:
        raise HTTPException(status_code=404, detail="Routine not found")
    return routine


@training_router.patch("/routines/{routine_id}", response_model=TrainingRoutineOut)
def update_routine(routine_id: UUID, data: TrainingRoutineUpdate, db: Session = Depends(get_db)):
    routine = coaching_service.update_routine(db, routine_id, data)
    if not routine:
        raise HTTPException(status_code=404, detail="Routine not found")
    return routine


@training_router.delete("/routines/{routine_id}", status_code=204)
def delete_routine(routine_id: UUID, db: Session = Depends(get_db)):
    deleted = coaching_service.delete_routine(db, routine_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Routine not found")


# ---------------------------------------------------------------------------
# Training Task Routes
# ---------------------------------------------------------------------------

@training_router.post("/routines/{routine_id}/tasks", response_model=TrainingTaskOut, status_code=201)
def add_task(routine_id: UUID, data: TrainingTaskCreate, db: Session = Depends(get_db)):
    routine = coaching_service.get_routine(db, routine_id)
    if not routine:
        raise HTTPException(status_code=404, detail="Routine not found")
    return coaching_service.add_task_to_routine(db, routine_id, data)


@training_router.patch("/tasks/{task_id}", response_model=TrainingTaskOut)
def update_task(task_id: UUID, data: TrainingTaskUpdate, db: Session = Depends(get_db)):
    task = coaching_service.update_task(db, task_id, data)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


# ---------------------------------------------------------------------------
# Weekly Training Plan Routes
# ---------------------------------------------------------------------------

@training_router.post("/weekly-plan", response_model=WeeklyTrainingPlanOut, status_code=201)
def create_plan(data: WeeklyTrainingPlanCreate, db: Session = Depends(get_db)):
    return coaching_service.create_weekly_plan(db, data)


@training_router.post("/weekly-plan/generate", response_model=WeeklyTrainingPlanOut, status_code=201)
def generate_plan(db: Session = Depends(get_db)):
    plan_data = coaching_service.generate_weekly_plan_from_mistakes(db)
    return coaching_service.create_weekly_plan(db, plan_data)


@training_router.get("/weekly-plan/current", response_model=WeeklyTrainingPlanOut | None)
def get_current_plan(db: Session = Depends(get_db)):
    return coaching_service.get_current_weekly_plan(db)


@training_router.get("/weekly-plan", response_model=List[WeeklyTrainingPlanOut])
def get_all_plans(db: Session = Depends(get_db)):
    return coaching_service.get_all_weekly_plans(db)


@training_router.patch("/weekly-plan/{plan_id}", response_model=WeeklyTrainingPlanOut)
def update_plan(plan_id: UUID, data: WeeklyTrainingPlanUpdate, db: Session = Depends(get_db)):
    plan = coaching_service.update_weekly_plan(db, plan_id, data)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan


# ---------------------------------------------------------------------------
# Recommendations
# ---------------------------------------------------------------------------

@training_router.get("/recommendations", response_model=List[TrainingRecommendation])
def get_recommendations(match_count: int = 5, db: Session = Depends(get_db)):
    return coaching_service.get_recommendations(db, match_count)


# ---------------------------------------------------------------------------
# Tactical Concept Routes
# ---------------------------------------------------------------------------

@training_router.get("/concepts", response_model=List[TacticalConceptOut])
def get_concepts(db: Session = Depends(get_db)):
    return coaching_service.get_all_concepts(db)


@training_router.get("/concepts/{concept_id}", response_model=TacticalConceptOut)
def get_concept(concept_id: UUID, db: Session = Depends(get_db)):
    concept = coaching_service.get_concept(db, concept_id)
    if not concept:
        raise HTTPException(status_code=404, detail="Concept not found")
    return concept
