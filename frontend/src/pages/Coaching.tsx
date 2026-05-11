import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCoachingPhases, completePhase } from '../services/api'
import { SectionTitle, Card, Btn, LoadingSpinner } from '../components/ui'
import type { CoachingPhase } from '../types'

const STATUS_CONFIG = {
  ACTIVE: { color: 'var(--red)', bg: 'rgba(226,75,74,0.1)', label: 'Active' },
  COMPLETED: { color: 'var(--green)', bg: 'rgba(99,153,34,0.1)', label: 'Completed' },
  LOCKED: { color: 'var(--text-3)', bg: 'rgba(255,255,255,0.05)', label: 'Locked' },
}

export default function CoachingPage() {
  const qc = useQueryClient()
  const { data: phases, isLoading } = useQuery({ queryKey: ['phases'], queryFn: getCoachingPhases })

  const completeMutation = useMutation({
    mutationFn: completePhase,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phases'] }),
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      <SectionTitle>Coaching Program</SectionTitle>
      <p style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 24, lineHeight: 1.7 }}>
        A structured 7-phase improvement system. Complete each phase before unlocking the next.
        Your progress through the phases drives your daily training and weekly focus.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {phases?.map((phase: CoachingPhase) => {
          const cfg = STATUS_CONFIG[phase.status]
          const isActive = phase.status === 'ACTIVE'
          const isDone = phase.status === 'COMPLETED'
          const isLocked = phase.status === 'LOCKED'
          return (
            <div key={phase.id} style={{
              background: 'var(--bg-card)', border: '1px solid',
              borderColor: isActive ? 'rgba(226,75,74,0.35)' : 'var(--border)',
              borderRadius: 12, padding: '20px 24px',
              opacity: isLocked ? 0.55 : 1,
              transition: 'opacity 0.2s',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                    background: cfg.bg, border: `2px solid ${cfg.color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: cfg.color,
                  }}>
                    {isDone ? '✓' : phase.phase_number}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>
                      Phase {phase.phase_number}: {phase.name}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      <span style={{ background: cfg.bg, color: cfg.color, padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                        {cfg.label}
                      </span>
                    </div>
                  </div>
                </div>
                {isActive && (
                  <Btn variant="outline" onClick={() => completeMutation.mutate(phase.id.toString())}
                    disabled={completeMutation.isPending}>
                    ✓ Mark Complete
                  </Btn>
                )}
              </div>

              {phase.description && (
                <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16, lineHeight: 1.7 }}>{phase.description}</p>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                {phase.focus_areas.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Focus areas</div>
                    {phase.focus_areas.slice(0, 4).map((item, i) => (
                      <div key={i} style={{ fontSize: 12, color: 'var(--text-2)', padding: '3px 0', display: 'flex', gap: 6 }}>
                        <span style={{ color: 'var(--red)', flexShrink: 0 }}>▸</span>{item}
                      </div>
                    ))}
                    {phase.focus_areas.length > 4 && (
                      <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>+{phase.focus_areas.length - 4} more</div>
                    )}
                  </div>
                )}
                {phase.required_activities.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Required activities</div>
                    {phase.required_activities.slice(0, 4).map((item, i) => (
                      <div key={i} style={{ fontSize: 12, color: 'var(--text-2)', padding: '3px 0', display: 'flex', gap: 6 }}>
                        <span style={{ color: 'var(--amber)', flexShrink: 0 }}>▸</span>{item}
                      </div>
                    ))}
                  </div>
                )}
                {phase.completion_criteria.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Completion criteria</div>
                    {phase.completion_criteria.map((item, i) => (
                      <div key={i} style={{ fontSize: 12, color: 'var(--text-2)', padding: '3px 0', display: 'flex', gap: 6 }}>
                        <span style={{ color: 'var(--green)', flexShrink: 0 }}>▸</span>{item}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
