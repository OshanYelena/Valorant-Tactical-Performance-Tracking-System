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
