from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import date, datetime
from uuid import UUID
from app.core.enums import PhaseStatus, RoutineType, TaskStatus, TaskDifficulty, TaskCategory, PlanStatus


# --- Coaching Phase ---

class CoachingPhaseOut(BaseModel):
    id: UUID
    phase_number: int
    name: str
    description: Optional[str]
    focus_areas: List[str]
    required_activities: List[str]
    completion_criteria: List[str]
    status: PhaseStatus
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CoachingPhaseUpdate(BaseModel):
    status: Optional[PhaseStatus] = None


# --- Training Task ---

class TrainingTaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[TaskCategory] = None
    duration_minutes: int = 10
    difficulty: TaskDifficulty = TaskDifficulty.MEDIUM


class TrainingTaskUpdate(BaseModel):
    status: Optional[TaskStatus] = None
    reflection_note: Optional[str] = None


class TrainingTaskOut(BaseModel):
    id: UUID
    routine_id: UUID
    title: str
    description: Optional[str]
    category: Optional[TaskCategory]
    duration_minutes: int
    difficulty: TaskDifficulty
    status: TaskStatus
    reflection_note: Optional[str]

    model_config = {"from_attributes": True}


# --- Training Routine ---

class TrainingRoutineCreate(BaseModel):
    date: date
    phase_id: Optional[UUID] = None
    routine_type: RoutineType
    title: str
    estimated_minutes: int = 30
    notes: Optional[str] = None
    tasks: List[TrainingTaskCreate] = []


class TrainingRoutineUpdate(BaseModel):
    status: Optional[TaskStatus] = None
    notes: Optional[str] = None


class TrainingRoutineOut(BaseModel):
    id: UUID
    date: date
    phase_id: Optional[UUID]
    routine_type: RoutineType
    title: str
    estimated_minutes: int
    status: TaskStatus
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    tasks: List[TrainingTaskOut] = []

    model_config = {"from_attributes": True}


# --- Weekly Training Plan ---

class WeeklyTrainingPlanCreate(BaseModel):
    week_start: date
    week_end: date
    main_focus: Optional[str] = None
    phase_focus: Optional[str] = None
    target_metric: Optional[str] = None
    monday_plan: Optional[str] = None
    tuesday_plan: Optional[str] = None
    wednesday_plan: Optional[str] = None
    thursday_plan: Optional[str] = None
    friday_plan: Optional[str] = None
    saturday_plan: Optional[str] = None
    sunday_plan: Optional[str] = None


class WeeklyTrainingPlanUpdate(BaseModel):
    main_focus: Optional[str] = None
    phase_focus: Optional[str] = None
    target_metric: Optional[str] = None
    monday_plan: Optional[str] = None
    tuesday_plan: Optional[str] = None
    wednesday_plan: Optional[str] = None
    thursday_plan: Optional[str] = None
    friday_plan: Optional[str] = None
    saturday_plan: Optional[str] = None
    sunday_plan: Optional[str] = None
    status: Optional[PlanStatus] = None
    review_notes: Optional[str] = None


class WeeklyTrainingPlanOut(BaseModel):
    id: UUID
    week_start: date
    week_end: date
    main_focus: Optional[str]
    phase_focus: Optional[str]
    target_metric: Optional[str]
    monday_plan: Optional[str]
    tuesday_plan: Optional[str]
    wednesday_plan: Optional[str]
    thursday_plan: Optional[str]
    friday_plan: Optional[str]
    saturday_plan: Optional[str]
    sunday_plan: Optional[str]
    status: PlanStatus
    review_notes: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- Tactical Concept ---

class TacticalConceptOut(BaseModel):
    id: UUID
    name: str
    phase: Optional[str]
    explanation: Optional[str]
    example: Optional[str]
    related_mistakes: List[str]
    practice_task: Optional[str]

    model_config = {"from_attributes": True}


# --- Mistake-to-Training Recommendation ---

class TrainingRecommendation(BaseModel):
    mistake_category: str
    mistake_label: str
    recommended_category: str
    tasks: List[str]
