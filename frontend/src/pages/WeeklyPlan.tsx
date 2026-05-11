import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCurrentWeeklyPlan, getAllWeeklyPlans, generateWeeklyPlan, updateWeeklyPlan } from '../services/api'
import { SectionTitle, Card, Btn, FormGroup, LoadingSpinner, EmptyState } from '../components/ui'
import type { WeeklyTrainingPlan } from '../types'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
const DAY_LABELS: Record<typeof DAYS[number], string> = {
  monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
  thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun',
}

export default function WeeklyPlanPage() {
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [editNotes, setEditNotes] = useState('')

  const { data: current, isLoading } = useQuery({ queryKey: ['current-plan'], queryFn: getCurrentWeeklyPlan })
  const { data: allPlans } = useQuery({ queryKey: ['all-plans'], queryFn: getAllWeeklyPlans })

  const generateMutation = useMutation({
    mutationFn: generateWeeklyPlan,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['current-plan'] }); qc.invalidateQueries({ queryKey: ['all-plans'] }) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => updateWeeklyPlan(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['current-plan'] }); setEditing(false) },
  })

  const todayDay = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]

  if (isLoading) return <LoadingSpinner />

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>Weekly Training Plan</SectionTitle>
        <Btn variant="primary" onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}>
          {generateMutation.isPending ? 'Generating...' : '⟳ Generate from mistakes'}
        </Btn>
      </div>

      {!current ? (
        <div>
          <EmptyState message="No active weekly plan. Generate one from your match data, or create manually." />
          {generateMutation.isError && (
            <p style={{ color: 'var(--red)', fontSize: 13, textAlign: 'center', marginTop: 8 }}>
              Add at least one match with a death breakdown first.
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(226,75,74,0.12), rgba(55,138,221,0.06))',
            border: '1px solid rgba(226,75,74,0.25)', borderRadius: 12, padding: '22px 26px', marginBottom: 20,
          }}>
            <div style={{ fontSize: 11, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
              {current.week_start} → {current.week_end}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
              {current.main_focus ?? 'Tactical Improvement Week'}
            </div>
            {current.phase_focus && (
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 10 }}>{current.phase_focus}</div>
            )}
            {current.target_metric && (
              <div style={{ fontSize: 13, color: 'var(--red)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                ⟡ TARGET: {current.target_metric}
              </div>
            )}
          </div>

          {/* Day-by-day schedule */}
          <Card title="This week's schedule" style={{ marginBottom: 16 }}>
            {DAYS.map(day => {
              const plan = current[`${day}_plan` as keyof WeeklyTrainingPlan] as string | null
              const isToday = day === todayDay
              return (
                <div key={day} style={{
                  display: 'grid', gridTemplateColumns: '80px 1fr', gap: 12,
                  padding: '10px 0', borderBottom: '1px solid var(--border)',
                  background: isToday ? 'rgba(226,75,74,0.04)' : 'transparent',
                }}>
                  <div style={{ fontSize: 13, fontFamily: 'var(--font-display)', fontWeight: isToday ? 700 : 400, color: isToday ? 'var(--red)' : 'var(--text-2)', paddingTop: 1 }}>
                    {DAY_LABELS[day]}{isToday && ' ◀'}
                  </div>
                  <div style={{ fontSize: 13, color: plan ? 'var(--text)' : 'var(--text-3)', fontStyle: plan ? 'normal' : 'italic' }}>
                    {plan ?? 'Rest day'}
                  </div>
                </div>
              )
            })}
          </Card>

          {/* Review notes */}
          <Card title="Weekly review notes" style={{ marginBottom: 16 }}>
            {editing ? (
              <div>
                <textarea
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  style={{ width: '100%', marginBottom: 10 }}
                  placeholder="What improved? What still needs work? What's the focus for next week?"
                  rows={4}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn variant="primary" onClick={() => updateMutation.mutate({ id: current.id, data: { review_notes: editNotes } })}>Save notes</Btn>
                  <Btn onClick={() => setEditing(false)}>Cancel</Btn>
                </div>
              </div>
            ) : (
              <div>
                {current.review_notes ? (
                  <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-2)', marginBottom: 10 }}>{current.review_notes}</p>
                ) : (
                  <p style={{ fontSize: 13, color: 'var(--text-3)', fontStyle: 'italic', marginBottom: 10 }}>No notes yet. Add your review at the end of the week.</p>
                )}
                <Btn onClick={() => { setEditNotes(current.review_notes ?? ''); setEditing(true) }}>✎ Edit notes</Btn>
              </div>
            )}
          </Card>
        </>
      )}

      {/* History */}
      {allPlans && allPlans.length > 1 && (
        <Card title="Previous plans">
          {allPlans.filter(p => p.id !== current?.id).slice(0, 5).map((plan: WeeklyTrainingPlan) => (
            <div key={plan.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <div>
                <div style={{ fontWeight: 500 }}>{plan.main_focus ?? 'Untitled plan'}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{plan.week_start} → {plan.week_end}</div>
              </div>
              <span style={{
                fontSize: 11, padding: '2px 10px', borderRadius: 20, alignSelf: 'center',
                background: plan.status === 'COMPLETED' ? 'rgba(99,153,34,0.1)' : 'var(--bg-card2)',
                color: plan.status === 'COMPLETED' ? 'var(--green)' : 'var(--text-3)',
              }}>
                {plan.status}
              </span>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
