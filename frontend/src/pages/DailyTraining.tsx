import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getRoutinesToday, getRoutines, createRoutine, updateRoutine,
  updateTask, deleteRoutine, getRecommendations, getCurrentPhase
} from '../services/api'
import { SectionTitle, Card, Btn, FormGroup, LoadingSpinner, EmptyState } from '../components/ui'
import type { TrainingRoutine, RoutineType, TaskStatus } from '../types'

const ROUTINE_LABELS: Record<RoutineType, string> = {
  WARMUP: 'Warmup (30 min)', AIM: 'Aim Training', SOVA_UTILITY: 'Sova Utility',
  TACTICAL_DECISION: 'Tactical Decision', VOD_REVIEW: 'VOD Review',
  RANKED_SESSION: 'Ranked Session', FULL_STANDARD: 'Standard (60 min)', DEEP_TRAINING: 'Deep Training (90 min)',
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  NOT_STARTED: 'var(--text-3)', IN_PROGRESS: 'var(--amber)', COMPLETED: 'var(--green)', SKIPPED: 'var(--gray)',
}

const today = new Date().toISOString().split('T')[0]

export default function DailyTraining() {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [reflection, setReflection] = useState<Record<string, string>>({})
  const [showReflection, setShowReflection] = useState<string | null>(null)
  const [form, setForm] = useState({ routine_type: 'FULL_STANDARD' as RoutineType, title: '', estimated_minutes: 60, notes: '' })

  const { data: todayRoutines, isLoading } = useQuery({ queryKey: ['routines-today'], queryFn: getRoutinesToday })
  const { data: recommendations } = useQuery({ queryKey: ['recommendations'], queryFn: getRecommendations })
  const { data: currentPhase } = useQuery({ queryKey: ['current-phase'], queryFn: getCurrentPhase })

  const createMutation = useMutation({
    mutationFn: createRoutine,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['routines-today'] }); setShowCreate(false) },
  })

  const updateRoutineMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => updateRoutine(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routines-today'] }),
  })

  const taskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => updateTask(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routines-today'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteRoutine,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routines-today'] }),
  })

  const handleCreateFromTemplate = (type: RoutineType) => {
    const templates: Partial<Record<RoutineType, { title: string; minutes: number; tasks: { title: string; duration_minutes: number }[] }>> = {
      WARMUP: { title: 'Short Daily Warmup', minutes: 30, tasks: [
        { title: '5 min range warmup — crosshair at head level only', duration_minutes: 5 },
        { title: '10 min deathmatch — one mechanical focus only', duration_minutes: 10 },
        { title: '10 min tactical or Sova drill', duration_minutes: 10 },
        { title: '5 min pre-match focus review', duration_minutes: 5 },
      ]},
      FULL_STANDARD: { title: 'Standard Training (60 min)', minutes: 60, tasks: [
        { title: '10 min aim warmup', duration_minutes: 10 },
        { title: '15 min deathmatch', duration_minutes: 15 },
        { title: '15 min Sova utility or map drill', duration_minutes: 15 },
        { title: '10 min VOD / death review', duration_minutes: 10 },
        { title: '10 min ranked preparation checklist', duration_minutes: 10 },
      ]},
      DEEP_TRAINING: { title: 'Deep Training Session (90 min)', minutes: 90, tasks: [
        { title: '15 min aim foundation', duration_minutes: 15 },
        { title: '20 min deathmatch with constraint (no crouching)', duration_minutes: 20 },
        { title: '20 min Sova map-specific utility practice', duration_minutes: 20 },
        { title: '20 min VOD review and OODA classification', duration_minutes: 20 },
        { title: '15 min ranked block preparation', duration_minutes: 15 },
      ]},
    }
    const t = templates[type]
    createMutation.mutate({ date: today, routine_type: type, title: t?.title ?? type, estimated_minutes: t?.minutes ?? 30, tasks: t?.tasks ?? [] })
  }

  const cycleTaskStatus = (task: { id: string; status: TaskStatus }) => {
    const next: Record<TaskStatus, TaskStatus> = {
      NOT_STARTED: 'IN_PROGRESS', IN_PROGRESS: 'COMPLETED', COMPLETED: 'SKIPPED', SKIPPED: 'NOT_STARTED'
    }
    taskMutation.mutate({ id: task.id, data: { status: next[task.status] } })
  }

  const saveReflection = (taskId: string) => {
    if (reflection[taskId]) {
      taskMutation.mutate({ id: taskId, data: { reflection_note: reflection[taskId] } })
      setShowReflection(null)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>Daily Training</SectionTitle>
        <Btn variant="primary" onClick={() => setShowCreate(!showCreate)}>+ New Routine</Btn>
      </div>

      {currentPhase && (
        <div style={{ background: 'rgba(226,75,74,0.07)', border: '1px solid rgba(226,75,74,0.2)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13 }}>
          <span style={{ color: 'var(--text-3)' }}>Current phase: </span>
          <strong style={{ color: 'var(--red)' }}>Phase {currentPhase.phase_number}: {currentPhase.name}</strong>
        </div>
      )}

      {/* Quick template buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {(['WARMUP', 'FULL_STANDARD', 'DEEP_TRAINING'] as RoutineType[]).map(t => (
          <Btn key={t} onClick={() => handleCreateFromTemplate(t)} disabled={createMutation.isPending}>
            ⚡ {ROUTINE_LABELS[t]}
          </Btn>
        ))}
      </div>

      {/* Mistake-based recommendations */}
      {recommendations && recommendations.length > 0 && (
        <Card title="Recommended training (based on your top mistakes)" style={{ marginBottom: 20 }}>
          {recommendations.slice(0, 2).map((rec, i) => (
            <div key={i} style={{ padding: '10px 0', borderBottom: i < recommendations.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ fontSize: 12, color: 'var(--red)', fontWeight: 500, marginBottom: 6 }}>
                Top mistake: {rec.mistake_label}
              </div>
              {rec.tasks.map((task, j) => (
                <div key={j} style={{ fontSize: 13, color: 'var(--text-2)', padding: '2px 0', paddingLeft: 12 }}>
                  ▸ {task}
                </div>
              ))}
            </div>
          ))}
        </Card>
      )}

      {/* Create form */}
      {showCreate && (
        <Card style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 14 }}>Create custom routine</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <FormGroup label="Title"><input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Sova info control session" /></FormGroup>
            <FormGroup label="Type">
              <select value={form.routine_type} onChange={e => setForm(p => ({ ...p, routine_type: e.target.value as RoutineType }))}>
                {(Object.keys(ROUTINE_LABELS) as RoutineType[]).map(k => <option key={k} value={k}>{ROUTINE_LABELS[k]}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Est. minutes"><input type="number" value={form.estimated_minutes} onChange={e => setForm(p => ({ ...p, estimated_minutes: +e.target.value }))} /></FormGroup>
            <FormGroup label="Notes"><input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Optional context..." /></FormGroup>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="primary" onClick={() => createMutation.mutate({ date: today, ...form, tasks: [] })} disabled={!form.title || createMutation.isPending}>Save</Btn>
            <Btn onClick={() => setShowCreate(false)}>Cancel</Btn>
          </div>
        </Card>
      )}

      {/* Today's routines */}
      <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
        Today — {today}
      </div>

      {isLoading ? <LoadingSpinner /> : !todayRoutines?.length ? (
        <EmptyState message="No routines today. Use a template above or create a custom one." />
      ) : (
        todayRoutines.map((routine: TrainingRoutine) => {
          const completedTasks = routine.tasks.filter(t => t.status === 'COMPLETED').length
          const totalTasks = routine.tasks.length
          const pct = totalTasks > 0 ? Math.round(completedTasks / totalTasks * 100) : 0
          return (
            <Card key={routine.id} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>{routine.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
                    {ROUTINE_LABELS[routine.routine_type]} · {routine.estimated_minutes} min
                    {routine.notes && ` · ${routine.notes}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: pct === 100 ? 'var(--green)' : 'var(--text-2)' }}>
                    {completedTasks}/{totalTasks} done
                  </span>
                  <Btn onClick={() => updateRoutineMutation.mutate({ id: routine.id, data: { status: 'COMPLETED' } })}>
                    {routine.status === 'COMPLETED' ? '✓ Done' : 'Mark done'}
                  </Btn>
                  <Btn variant="danger" onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(routine.id) }}>✕</Btn>
                </div>
              </div>

              {/* Progress bar */}
              {totalTasks > 0 && (
                <div style={{ height: 4, background: 'var(--bg-card2)', borderRadius: 2, marginBottom: 14, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--green)', transition: 'width 0.3s' }} />
                </div>
              )}

              {/* Task checklist */}
              {routine.tasks.map(task => (
                <div key={task.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      onClick={() => cycleTaskStatus(task)}
                      style={{
                        width: 22, height: 22, borderRadius: 4, border: `2px solid ${STATUS_COLORS[task.status]}`,
                        background: task.status === 'COMPLETED' ? 'var(--green)' : 'transparent',
                        cursor: 'pointer', flexShrink: 0, color: '#fff', fontSize: 12,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {task.status === 'COMPLETED' ? '✓' : task.status === 'SKIPPED' ? '–' : task.status === 'IN_PROGRESS' ? '▶' : ''}
                    </button>
                    <span style={{ fontSize: 13, textDecoration: task.status === 'COMPLETED' ? 'line-through' : 'none', color: task.status === 'COMPLETED' ? 'var(--text-3)' : 'var(--text)', flex: 1 }}>
                      {task.title}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{task.duration_minutes}m</span>
                    <button onClick={() => setShowReflection(showReflection === task.id ? null : task.id)}
                      style={{ fontSize: 11, color: 'var(--blue)', background: 'none', border: 'none', cursor: 'pointer' }}>
                      {task.reflection_note ? '✎ edit' : '+ reflect'}
                    </button>
                  </div>
                  {task.reflection_note && showReflection !== task.id && (
                    <div style={{ fontSize: 12, color: 'var(--text-3)', paddingLeft: 32, fontStyle: 'italic' }}>"{task.reflection_note}"</div>
                  )}
                  {showReflection === task.id && (
                    <div style={{ paddingLeft: 32, display: 'flex', gap: 8 }}>
                      <input style={{ flex: 1, fontSize: 12 }} value={reflection[task.id] ?? task.reflection_note ?? ''}
                        onChange={e => setReflection(p => ({ ...p, [task.id]: e.target.value }))}
                        placeholder="What did you notice? What improved?" />
                      <Btn onClick={() => saveReflection(task.id)}>Save</Btn>
                    </div>
                  )}
                </div>
              ))}
            </Card>
          )
        })
      )}
    </div>
  )
}
