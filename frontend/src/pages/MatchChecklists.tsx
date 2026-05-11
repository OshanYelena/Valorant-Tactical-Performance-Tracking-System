import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getWeeklyFocus, getCurrentPhase, getRecommendations } from '../services/api'
import { SectionTitle, Card } from '../components/ui'
import { useNavigate } from 'react-router-dom'

function CheckItem({ text, checked, onChange }: { text: string; checked: boolean; onChange: () => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
      <div onClick={onChange} style={{
        width: 22, height: 22, borderRadius: 5, border: `2px solid ${checked ? 'var(--green)' : 'var(--border)'}`,
        background: checked ? 'var(--green)' : 'transparent', flexShrink: 0, marginTop: 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, cursor: 'pointer',
        transition: 'all 0.15s',
      }}>
        {checked ? '✓' : ''}
      </div>
      <span style={{ fontSize: 13, lineHeight: 1.6, textDecoration: checked ? 'line-through' : 'none', color: checked ? 'var(--text-3)' : 'var(--text)' }}>
        {text}
      </span>
    </label>
  )
}

export function PreMatchPage() {
  const navigate = useNavigate()
  const [checks, setChecks] = useState<Record<number, boolean>>({})
  const { data: focus } = useQuery({ queryKey: ['weekly-focus'], queryFn: getWeeklyFocus })
  const { data: phase } = useQuery({ queryKey: ['current-phase'], queryFn: getCurrentPhase })

  const toggle = (i: number) => setChecks(p => ({ ...p, [i]: !p[i] }))
  const completed = Object.values(checks).filter(Boolean).length

  const focusStatement = focus?.focus_statement ?? 'Stay focused on your current weakness.'
  const phaseName = phase ? `Phase ${phase.phase_number}: ${phase.name}` : 'Phase 0: Baseline Diagnosis'

  const items = [
    'Am I calm enough to queue? (If not, take 5 minutes first.)',
    `My current coaching phase: ${phaseName}`,
    `Today's tactical focus: "${focusStatement}"`,
    'What is my role as Sova this game? (Info before body.)',
    'What is the ONE mistake I am avoiding today?',
    'I will not queue again if I lose 2 in a row without reviewing.',
    'First rule on site entry: DRONE FIRST, then body.',
    'I will communicate at least one useful info call per round.',
  ]

  return (
    <div style={{ maxWidth: 600 }}>
      <SectionTitle>Pre-Match Checklist</SectionTitle>
      <p style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 20 }}>
        Complete this before queueing. If you can't answer item 3 and 5, you are not ready.
      </p>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13 }}>
          <span style={{ color: 'var(--text-3)' }}>Readiness</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: completed >= 6 ? 'var(--green)' : 'var(--amber)' }}>
            {completed}/{items.length} — {completed >= 6 ? 'Ready to queue ✓' : 'Not ready yet'}
          </span>
        </div>
        <div style={{ height: 4, background: 'var(--bg-card2)', borderRadius: 2, marginBottom: 16, overflow: 'hidden' }}>
          <div style={{ width: `${(completed / items.length) * 100}%`, height: '100%', background: completed >= 6 ? 'var(--green)' : 'var(--amber)', transition: 'width 0.3s' }} />
        </div>
        {items.map((item, i) => (
          <CheckItem key={i} text={item} checked={!!checks[i]} onChange={() => toggle(i)} />
        ))}
      </Card>

      {focus?.practice_instruction && (
        <div style={{ marginTop: 16, background: 'rgba(226,75,74,0.07)', border: '1px solid rgba(226,75,74,0.2)', borderRadius: 10, padding: '14px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Training drill reminder</div>
          <p style={{ fontSize: 13, lineHeight: 1.7 }}>{focus.practice_instruction}</p>
        </div>
      )}
    </div>
  )
}

export function PostMatchPage() {
  const navigate = useNavigate()
  const [checks, setChecks] = useState<Record<number, boolean>>({})
  const [notes, setNotes] = useState({ topDeath: '', followedFocus: '', goodRound: '', thrownRound: '', correction: '' })
  const { data: recommendations } = useQuery({ queryKey: ['recommendations'], queryFn: getRecommendations })

  const toggle = (i: number) => setChecks(p => ({ ...p, [i]: !p[i] }))

  const checkItems = [
    'I have identified my most common death reason this match.',
    'I checked whether I followed today\'s tactical focus.',
    'I can name one round I played well and why.',
    'I can name one round I threw and what the decision error was.',
    'I have written the correction rule for next game.',
  ]

  return (
    <div style={{ maxWidth: 680 }}>
      <SectionTitle>Post-Match Review</SectionTitle>
      <p style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 20 }}>
        Complete this immediately after your match. The review habit is the system.
      </p>

      <Card title="Review checklist" style={{ marginBottom: 16 }}>
        {checkItems.map((item, i) => (
          <CheckItem key={i} text={item} checked={!!checks[i]} onChange={() => toggle(i)} />
        ))}
      </Card>

      <Card title="Quick review notes" style={{ marginBottom: 16 }}>
        {[
          { key: 'topDeath', label: 'Most common death reason', placeholder: 'e.g. Overexposure — moved before drone cleared the angle' },
          { key: 'followedFocus', label: 'Did I follow today\'s focus?', placeholder: 'Yes/No — explain briefly' },
          { key: 'goodRound', label: 'One good round', placeholder: 'What went right? Why did it work?' },
          { key: 'thrownRound', label: 'One thrown round', placeholder: 'What was the decision error?' },
          { key: 'correction', label: 'Correction rule for next game', placeholder: 'e.g. Do not peek A main until drone confirms the box' },
        ].map(({ key, label, placeholder }) => (
          <div key={key} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{label}</div>
            <textarea
              value={notes[key as keyof typeof notes]}
              onChange={e => setNotes(p => ({ ...p, [key]: e.target.value }))}
              placeholder={placeholder}
              rows={2}
              style={{ width: '100%', fontSize: 13 }}
            />
          </div>
        ))}
        <button
          onClick={() => navigate('/add')}
          style={{
            width: '100%', padding: '10px', background: 'var(--red)', color: '#fff',
            border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer', marginTop: 4,
          }}
        >
          → Log full match review
        </button>
      </Card>

      {recommendations && recommendations.length > 0 && (
        <Card title="Based on your recent mistakes — train these next">
          {recommendations.slice(0, 1).map((rec, i) => (
            <div key={i}>
              <div style={{ fontSize: 12, color: 'var(--red)', marginBottom: 8, fontWeight: 500 }}>Top weakness: {rec.mistake_label}</div>
              {rec.tasks.map((task, j) => (
                <div key={j} style={{ fontSize: 13, color: 'var(--text-2)', padding: '4px 0', paddingLeft: 10 }}>▸ {task}</div>
              ))}
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
