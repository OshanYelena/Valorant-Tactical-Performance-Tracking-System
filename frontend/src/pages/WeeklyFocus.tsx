import { useQuery } from '@tanstack/react-query'
import { getWeeklyFocus, getInsights } from '../services/api'
import { SectionTitle, Card, InsightItem, LoadingSpinner, EmptyState } from '../components/ui'

const FOCUS_CATEGORY_LABELS: Record<string, string> = {
  POSITIONING_DISCIPLINE: 'Positioning Discipline',
  INFORMATION_GATHERING: 'Information Gathering',
  UTILITY_SAFETY: 'Utility Safety',
  AIM_POSITIONING: 'Aim Positioning',
  PANIC_CONTROL: 'Panic Control',
  TEAMPLAY_AND_TRADING: 'Teamplay & Trading',
  TIMING_DISCIPLINE: 'Timing Discipline',
  MECHANICS: 'Mechanics',
}

export default function WeeklyFocusPage() {
  const { data: focus, isLoading } = useQuery({ queryKey: ['weekly-focus'], queryFn: getWeeklyFocus })
  const { data: insights } = useQuery({ queryKey: ['insights'], queryFn: getInsights })

  if (isLoading) return <LoadingSpinner />

  return (
    <div style={{ maxWidth: 720 }}>
      <SectionTitle>Weekly Focus</SectionTitle>

      {!focus ? (
        <EmptyState message="Add at least 1 match with a death breakdown to generate your weekly focus." />
      ) : (
        <>
          <div style={{
            background: 'linear-gradient(135deg, rgba(226,75,74,0.15), rgba(83,74,183,0.08))',
            border: '1px solid rgba(226,75,74,0.25)', borderRadius: 12,
            padding: '24px 28px', marginBottom: 20,
          }}>
            <div style={{ fontSize: 11, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              {focus.week_start} → {focus.week_end}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 8, lineHeight: 1.2 }}>
              {FOCUS_CATEGORY_LABELS[focus.focus_category] ?? focus.focus_category}
            </div>
            <div style={{ fontSize: 15, color: 'var(--text)', marginBottom: 16, lineHeight: 1.7 }}>
              {focus.focus_statement}
            </div>

            {focus.reason && (
              <div style={{ fontSize: 13, color: 'var(--text-2)', background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '12px 16px', marginBottom: 12 }}>
                <span style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Why this focus: </span>
                {focus.reason}
              </div>
            )}

            {focus.target_metric && (
              <div style={{ fontSize: 13, fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--red)', marginBottom: 8 }}>
                ⟡ TARGET: {focus.target_metric}
              </div>
            )}
          </div>

          {focus.practice_instruction && (
            <Card title="Practice drill" style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text)' }}>
                {focus.practice_instruction}
              </div>
            </Card>
          )}

          <Card title="Pre-game checklist" style={{ marginBottom: 20 }}>
            {[
              `Before every peek: what angle can kill me?`,
              `Before every site enter: do I have info?`,
              `Before every utility use: am I in full cover?`,
              `After a death: what was the root cause? Write it down.`,
              `After the match: complete the review within 30 minutes.`,
            ].map((item, i) => (
              <label key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: i < 4 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: 'auto', marginTop: 3 }} />
                <span style={{ fontSize: 13, lineHeight: 1.6 }}>{item}</span>
              </label>
            ))}
          </Card>
        </>
      )}

      {insights && insights.length > 0 && (
        <Card title="Current insights">
          {insights.map((ins, i) => (
            <InsightItem key={i} message={ins.message} type={ins.insight_type} evidence={ins.evidence} />
          ))}
        </Card>
      )}
    </div>
  )
}
