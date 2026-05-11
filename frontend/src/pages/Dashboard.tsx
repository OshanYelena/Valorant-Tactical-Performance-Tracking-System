import { useQuery } from '@tanstack/react-query'
import { getDashboardSummary, getInsights, getMatches, getWeeklyFocus } from '../services/api'
import { MetricCard, Card, DeathBar, ResultBadge, ReviewDot, SectionTitle, InsightItem, LoadingSpinner, EmptyState } from '../components/ui'
import { DEATH_CATEGORIES, DEATH_CATEGORY_LABELS } from '../types/constants'
import type { DeathCategory } from '../types'

export default function Dashboard() {
  const { data: summary, isLoading: loadingS } = useQuery({ queryKey: ['summary'], queryFn: getDashboardSummary })
  const { data: insights } = useQuery({ queryKey: ['insights'], queryFn: getInsights })
  const { data: matches } = useQuery({ queryKey: ['matches'], queryFn: () => getMatches() })
  const { data: focus } = useQuery({ queryKey: ['weekly-focus'], queryFn: getWeeklyFocus })

  if (loadingS) return <LoadingSpinner />

  const recentMatches = matches?.slice(0, 6) ?? []

  // Compute death totals from top_3 + rest for bar chart
  const top3 = summary?.top_3_mistakes ?? []
  const maxDeaths = top3[0]?.total ?? 1

  return (
    <div>
      <SectionTitle>Dashboard</SectionTitle>

      {focus && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(226,75,74,0.12), rgba(226,75,74,0.04))',
          border: '1px solid rgba(226,75,74,0.3)', borderRadius: 10, padding: '18px 22px', marginBottom: 24,
        }}>
          <div style={{ fontSize: 11, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
            ⟡ This week's focus
          </div>
          <div style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 4 }}>
            {focus.focus_statement}
          </div>
          {focus.practice_instruction && (
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{focus.practice_instruction}</div>
          )}
          {focus.target_metric && (
            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--red)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
              TARGET: {focus.target_metric}
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        <MetricCard label="Matches reviewed" value={summary?.total_matches ?? 0} accent />
        <MetricCard label="Win rate" value={`${summary?.win_rate ?? 0}%`} sub={`${summary?.wins ?? 0}W · ${summary?.losses ?? 0}L`} />
        <MetricCard label="Avg ACS" value={summary?.avg_acs ?? 0} />
        <MetricCard label="Avg K/D" value={summary?.avg_kd ?? 0} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <Card title="Top death reasons">
          {top3.length === 0 ? (
            <EmptyState message="No death data yet." />
          ) : (
            top3.map(item => (
              <DeathBar key={item.category} category={item.category as DeathCategory} count={item.total} maxCount={maxDeaths} />
            ))
          )}
          {summary?.most_common_death_reason && (
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)' }}>
              Top issue: <span style={{ color: 'var(--red)', fontWeight: 500 }}>
                {DEATH_CATEGORY_LABELS[summary.most_common_death_reason as DeathCategory]}
              </span>
            </div>
          )}
        </Card>

        <Card title="Recent insights">
          {!insights?.length ? (
            <EmptyState message="Add 3+ matches to generate insights." />
          ) : (
            insights.slice(0, 4).map((ins, i) => (
              <InsightItem key={i} message={ins.message} type={ins.insight_type} evidence={ins.evidence} />
            ))
          )}
        </Card>
      </div>

      <Card title="Recent matches">
        {recentMatches.length === 0 ? (
          <EmptyState message="No matches yet. Add your first match!" />
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {['Date', 'Map', 'Agent', 'Result', 'Score', 'KDA', 'ACS', 'Status'].map(h => (
                  <th key={h} style={{ padding: '6px 10px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentMatches.map(m => (
                <tr key={m.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 10px', color: 'var(--text-2)' }}>{m.date}</td>
                  <td style={{ padding: '10px 10px' }}>{m.map}</td>
                  <td style={{ padding: '10px 10px' }}>{m.agent}</td>
                  <td style={{ padding: '10px 10px' }}><ResultBadge result={m.result} /></td>
                  <td style={{ padding: '10px 10px', color: 'var(--text-2)' }}>{m.team_score}–{m.enemy_score}</td>
                  <td style={{ padding: '10px 10px' }}>{m.kills}/{m.deaths}/{m.assists}</td>
                  <td style={{ padding: '10px 10px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{m.acs}</td>
                  <td style={{ padding: '10px 10px' }}><ReviewDot status={m.review_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
        <Card>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>BEST MAP</div>
          <div style={{ fontSize: 20, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{summary?.best_map ?? '—'}</div>
        </Card>
        <Card>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>WORST MAP</div>
          <div style={{ fontSize: 20, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--red)' }}>{summary?.worst_map ?? '—'}</div>
        </Card>
        <Card>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>REVIEW RATE</div>
          <div style={{ fontSize: 20, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{summary?.review_completion_rate ?? 0}%</div>
        </Card>
      </div>
    </div>
  )
}
