import axios from 'axios'
import type {
  MatchCreate, MatchListItem, MatchDetail,
  DashboardSummary, AnalyticsTrends, WeeklyFocus,
  MapBreakdown, AgentBreakdown, Insight,
  DeathCategory, MatchResult
} from '../types'

const api = axios.create({
  baseURL: typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:8000/api`
    : '/api',
})

// Matches
export const getMatches = (params?: {
  map?: string; agent?: string; result?: MatchResult;
  date_from?: string; date_to?: string; mistake_category?: DeathCategory
}) => api.get<MatchListItem[]>('/matches', { params }).then(r => r.data)

export const getMatch = (id: string) =>
  api.get<MatchDetail>(`/matches/${id}`).then(r => r.data)

export const createMatch = (data: MatchCreate) =>
  api.post<MatchDetail>('/matches', data).then(r => r.data)

export const updateMatch = (id: string, data: Partial<MatchCreate>) =>
  api.patch<MatchDetail>(`/matches/${id}`, data).then(r => r.data)

export const deleteMatch = (id: string) =>
  api.delete(`/matches/${id}`)

export const setDeathBreakdown = (matchId: string, breakdowns: {
  category: DeathCategory; count: number; reason?: string; notes?: string
}[]) => api.post(`/matches/${matchId}/death-breakdown`, { breakdowns }).then(r => r.data)

export const addRoundReview = (matchId: string, data: object) =>
  api.post(`/matches/${matchId}/rounds`, data).then(r => r.data)

// Analytics
export const getDashboardSummary = () =>
  api.get<DashboardSummary>('/analytics/summary').then(r => r.data)

export const getTrends = () =>
  api.get<AnalyticsTrends>('/analytics/trends').then(r => r.data)

export const getInsights = () =>
  api.get<Insight[]>('/analytics/insights').then(r => r.data)

export const getWeeklyFocus = () =>
  api.get<WeeklyFocus | null>('/analytics/weekly-focus').then(r => r.data)

export const getMapBreakdown = () =>
  api.get<MapBreakdown[]>('/analytics/maps').then(r => r.data)

export const getAgentBreakdown = () =>
  api.get<AgentBreakdown[]>('/analytics/agents').then(r => r.data)

// Export
const getBaseUrl = () => `${window.location.protocol}//${window.location.hostname}:8000/api`
export const exportCSV = () => window.open(`${getBaseUrl()}/export/csv`, '_blank')
export const exportJSON = () => window.open(`${getBaseUrl()}/export/json`, '_blank')

// Coaching Phases
export const getCoachingPhases = () =>
  api.get<import('../types').CoachingPhase[]>('/coaching/phases').then(r => r.data)

export const getCurrentPhase = () =>
  api.get<import('../types').CoachingPhase | null>('/coaching/phases/current').then(r => r.data)

export const completePhase = (phaseId: string) =>
  api.post<import('../types').CoachingPhase>(`/coaching/phases/${phaseId}/complete`).then(r => r.data)

// Training Routines
export const getRoutinesToday = () =>
  api.get<import('../types').TrainingRoutine[]>('/training/routines/today').then(r => r.data)

export const getRoutines = (startDate?: string, endDate?: string) =>
  api.get<import('../types').TrainingRoutine[]>('/training/routines', {
    params: { start_date: startDate, end_date: endDate }
  }).then(r => r.data)

export const createRoutine = (data: import('../types').TrainingRoutineCreate) =>
  api.post<import('../types').TrainingRoutine>('/training/routines', data).then(r => r.data)

export const updateRoutine = (id: string, data: { status?: string; notes?: string }) =>
  api.patch<import('../types').TrainingRoutine>(`/training/routines/${id}`, data).then(r => r.data)

export const deleteRoutine = (id: string) => api.delete(`/training/routines/${id}`)

// Training Tasks
export const updateTask = (taskId: string, data: { status?: string; reflection_note?: string }) =>
  api.patch<import('../types').TrainingTask>(`/training/tasks/${taskId}`, data).then(r => r.data)

// Weekly Training Plan
export const getCurrentWeeklyPlan = () =>
  api.get<import('../types').WeeklyTrainingPlan | null>('/training/weekly-plan/current').then(r => r.data)

export const getAllWeeklyPlans = () =>
  api.get<import('../types').WeeklyTrainingPlan[]>('/training/weekly-plan').then(r => r.data)

export const generateWeeklyPlan = () =>
  api.post<import('../types').WeeklyTrainingPlan>('/training/weekly-plan/generate').then(r => r.data)

export const updateWeeklyPlan = (id: string, data: object) =>
  api.patch<import('../types').WeeklyTrainingPlan>(`/training/weekly-plan/${id}`, data).then(r => r.data)

// Recommendations
export const getRecommendations = () =>
  api.get<import('../types').TrainingRecommendation[]>('/training/recommendations').then(r => r.data)

// Tactical Concepts
export const getTacticalConcepts = () =>
  api.get<import('../types').TacticalConcept[]>('/training/concepts').then(r => r.data)
