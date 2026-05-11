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
