export type MatchResult = 'WIN' | 'LOSS' | 'DRAW'
export type ReviewStatus = 'NOT_REVIEWED' | 'PARTIALLY_REVIEWED' | 'FULLY_REVIEWED'
export type DeathCategory =
  | 'BAD_MECHANICS' | 'BAD_POSITIONING' | 'LACK_OF_INFORMATION'
  | 'PANIC_OR_MENTAL_ERROR' | 'BAD_AIM_POSITIONING' | 'UNSAFE_UTILITY_USAGE'
  | 'OVEREXPOSURE' | 'POOR_TIMING' | 'ISOLATED_FIGHT' | 'TEAMPLAY_ERROR' | 'OTHER'

export type TacticalFocusCategory =
  | 'POSITIONING_DISCIPLINE' | 'INFORMATION_GATHERING' | 'UTILITY_SAFETY'
  | 'AIM_POSITIONING' | 'PANIC_CONTROL' | 'TEAMPLAY_AND_TRADING'
  | 'TIMING_DISCIPLINE' | 'MECHANICS'

export type PhaseStatus = 'LOCKED' | 'ACTIVE' | 'COMPLETED'
export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED'
export type TaskDifficulty = 'EASY' | 'MEDIUM' | 'HARD'
export type TaskCategory =
  | 'AIM' | 'UTILITY_SAFETY' | 'INFORMATION_GATHERING' | 'POSITIONING'
  | 'MENTAL' | 'TEAMPLAY' | 'VOD_REVIEW' | 'RANKED_PREP' | 'SOVA_MECHANICS' | 'OODA'
export type RoutineType =
  | 'WARMUP' | 'AIM' | 'SOVA_UTILITY' | 'TACTICAL_DECISION'
  | 'VOD_REVIEW' | 'RANKED_SESSION' | 'FULL_STANDARD' | 'DEEP_TRAINING'
export type PlanStatus = 'ACTIVE' | 'COMPLETED' | 'SKIPPED'

export interface CoachingPhase {
  id: string
  phase_number: number
  name: string
  description: string | null
  focus_areas: string[]
  required_activities: string[]
  completion_criteria: string[]
  status: PhaseStatus
  created_at: string
  updated_at: string
}

export interface TrainingTask {
  id: string
  routine_id: string
  title: string
  description: string | null
  category: TaskCategory | null
  duration_minutes: number
  difficulty: TaskDifficulty
  status: TaskStatus
  reflection_note: string | null
}

export interface TrainingRoutine {
  id: string
  date: string
  phase_id: string | null
  routine_type: RoutineType
  title: string
  estimated_minutes: number
  status: TaskStatus
  notes: string | null
  created_at: string
  updated_at: string
  tasks: TrainingTask[]
}

export interface TrainingRoutineCreate {
  date: string
  phase_id?: string
  routine_type: RoutineType
  title: string
  estimated_minutes?: number
  notes?: string
  tasks?: { title: string; description?: string; category?: TaskCategory; duration_minutes?: number; difficulty?: TaskDifficulty }[]
}

export interface WeeklyTrainingPlan {
  id: string
  week_start: string
  week_end: string
  main_focus: string | null
  phase_focus: string | null
  target_metric: string | null
  monday_plan: string | null
  tuesday_plan: string | null
  wednesday_plan: string | null
  thursday_plan: string | null
  friday_plan: string | null
  saturday_plan: string | null
  sunday_plan: string | null
  status: PlanStatus
  review_notes: string | null
  created_at: string
  updated_at: string
}

export interface TacticalConcept {
  id: string
  name: string
  phase: string | null
  explanation: string | null
  example: string | null
  related_mistakes: string[]
  practice_task: string | null
}

export interface TrainingRecommendation {
  mistake_category: string
  mistake_label: string
  recommended_category: string
  tasks: string[]
}

export interface DeathBreakdown {
  id: string
  match_id: string
  category: DeathCategory
  reason: string | null
  count: number
  notes: string | null
}

export interface RoundReview {
  id: string
  match_id: string
  round_number: number
  side: 'ATTACK' | 'DEFENSE' | null
  round_outcome: 'WON' | 'LOST' | null
  personal_outcome: 'SURVIVED' | 'DIED' | 'CLUTCHED' | 'THREW' | 'CREATED_IMPACT' | null
  mistake_category: DeathCategory | null
  what_happened: string | null
  key_decision: string | null
  correct_alternative: string | null
  lesson: string | null
}

export interface MatchListItem {
  id: string
  date: string
  map: string
  agent: string
  role: string
  result: MatchResult
  team_score: number
  enemy_score: number
  acs: number
  kills: number
  deaths: number
  assists: number
  rank: string | null
  review_status: ReviewStatus
  top_mistake: DeathCategory | null
}

export interface MatchDetail extends MatchListItem {
  game_mode: string
  side_started: string | null
  queue_type: string | null
  mental_state: string | null
  energy_level: number | null
  warmup_completed: boolean
  vod_link: string | null
  match_notes: string | null
  good_round_note: string | null
  thrown_round_note: string | null
  repeat_mistake_note: string | null
  created_at: string
  updated_at: string
  death_breakdowns: DeathBreakdown[]
  round_reviews: RoundReview[]
}

export interface MatchCreate {
  date: string
  map: string
  agent: string
  role: string
  game_mode?: string
  result: MatchResult
  team_score: number
  enemy_score: number
  acs: number
  kills: number
  deaths: number
  assists: number
  rank?: string
  side_started?: string
  queue_type?: string
  mental_state?: string
  warmup_completed?: boolean
  vod_link?: string
  match_notes?: string
  good_round_note?: string
  thrown_round_note?: string
  repeat_mistake_note?: string
}

export interface DeathCategoryTotal {
  category: DeathCategory
  label: string
  total: number
  percentage: number
}

export interface DashboardSummary {
  total_matches: number
  wins: number
  losses: number
  draws: number
  win_rate: number
  avg_acs: number
  avg_kd: number
  avg_deaths: number
  total_deaths_analyzed: number
  most_common_death_reason: DeathCategory | null
  top_3_mistakes: DeathCategoryTotal[]
  best_map: string | null
  worst_map: string | null
  best_agent: string | null
  worst_agent: string | null
  review_completion_rate: number
}

export interface TrendPoint {
  date: string
  value: number
  label?: string
}

export interface MistakeTrend {
  category: DeathCategory
  label: string
  points: TrendPoint[]
}

export interface AnalyticsTrends {
  acs_trend: TrendPoint[]
  deaths_trend: TrendPoint[]
  win_loss_trend: TrendPoint[]
  mistake_trends: MistakeTrend[]
}

export interface WeeklyFocus {
  id: string
  week_start: string
  week_end: string
  focus_category: TacticalFocusCategory
  focus_statement: string
  reason: string | null
  target_metric: string | null
  practice_instruction: string | null
  created_at: string
}

export interface MapBreakdown {
  map: string
  total_matches: number
  wins: number
  losses: number
  avg_acs: number
  avg_deaths: number
  top_mistake: DeathCategory | null
}

export interface AgentBreakdown {
  agent: string
  total_matches: number
  wins: number
  avg_acs: number
  avg_deaths: number
  top_mistake: DeathCategory | null
}

export interface Insight {
  insight_type: string
  message: string
  evidence: Record<string, unknown> | null
}
