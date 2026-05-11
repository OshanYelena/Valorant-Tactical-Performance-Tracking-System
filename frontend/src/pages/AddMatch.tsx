import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createMatch, setDeathBreakdown } from '../services/api'
import { SectionTitle, Card, FormGroup, Btn } from '../components/ui'
import { MAPS, AGENTS, ROLES, RANKS, DEATH_CATEGORIES, DEATH_CATEGORY_LABELS } from '../types/constants'
import type { MatchCreate, DeathCategory } from '../types'

type DeathCounts = Record<DeathCategory, number>

const initDeaths = (): DeathCounts =>
  Object.fromEntries(DEATH_CATEGORIES.map(c => [c, 0])) as DeathCounts

export default function AddMatch() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState<MatchCreate>({
    date: today, map: 'Haven', agent: 'Sova', role: 'Initiator',
    game_mode: 'Competitive', result: 'LOSS',
    team_score: 10, enemy_score: 13, acs: 180, kills: 14, deaths: 16, assists: 4,
    rank: 'Gold', warmup_completed: false,
  })
  const [deathCounts, setDeathCounts] = useState<DeathCounts>(initDeaths())
  const [errors, setErrors] = useState<string[]>([])

  const totalEntered = Object.values(deathCounts).reduce((s, v) => s + v, 0)

  const mutation = useMutation({
    mutationFn: async () => {
      const match = await createMatch(form)
      const breakdowns = DEATH_CATEGORIES
        .filter(c => deathCounts[c] > 0)
        .map(c => ({ category: c, count: deathCounts[c] }))
      if (breakdowns.length > 0) {
        await setDeathBreakdown(match.id, breakdowns)
      }
      return match
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      qc.invalidateQueries({ queryKey: ['summary'] })
      qc.invalidateQueries({ queryKey: ['insights'] })
      qc.invalidateQueries({ queryKey: ['weekly-focus'] })
      navigate('/')
    },
    onError: (e: unknown) => {
      const msg = e instanceof Error ? e.message : 'Failed to save match'
      setErrors([msg])
    }
  })

  const set = (k: keyof MatchCreate, v: unknown) => setForm(p => ({ ...p, [k]: v }))
  const setDeath = (cat: DeathCategory, v: number) => setDeathCounts(p => ({ ...p, [cat]: Math.max(0, v) }))

  const handleSubmit = () => {
    const errs: string[] = []
    if (!form.date) errs.push('Date is required')
    if (form.kills < 0 || form.deaths < 0 || form.assists < 0) errs.push('KDA must be non-negative')
    if (errs.length) { setErrors(errs); return }
    setErrors([])
    mutation.mutate()
  }

  const sectionStyle = { marginBottom: 28 }
  const sectionTitleStyle = {
    fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase' as const,
    letterSpacing: '0.07em', marginBottom: 14, paddingBottom: 10,
    borderBottom: '1px solid var(--border)'
  }
  const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }

  return (
    <div style={{ maxWidth: 800 }}>
      <SectionTitle>Add Match Review</SectionTitle>

      {errors.length > 0 && (
        <div style={{ background: 'rgba(226,75,74,0.1)', border: '1px solid var(--red-dark)', borderRadius: 8, padding: '12px 16px', marginBottom: 20 }}>
          {errors.map((e, i) => <div key={i} style={{ color: 'var(--red)', fontSize: 13 }}>{e}</div>)}
        </div>
      )}

      <Card>
        {/* Match Summary */}
        <div style={sectionStyle}>
          <div style={sectionTitleStyle}>Match summary</div>
          <div style={gridStyle}>
            <FormGroup label="Date" required><input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></FormGroup>
            <FormGroup label="Map"><select value={form.map} onChange={e => set('map', e.target.value)}>{MAPS.map(m => <option key={m}>{m}</option>)}</select></FormGroup>
            <FormGroup label="Agent"><select value={form.agent} onChange={e => set('agent', e.target.value)}>{AGENTS.map(a => <option key={a}>{a}</option>)}</select></FormGroup>
            <FormGroup label="Role"><select value={form.role} onChange={e => set('role', e.target.value)}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></FormGroup>
            <FormGroup label="Result"><select value={form.result} onChange={e => set('result', e.target.value as 'WIN' | 'LOSS' | 'DRAW')}>
              <option>WIN</option><option>LOSS</option><option>DRAW</option>
            </select></FormGroup>
            <FormGroup label="Team score"><input type="number" value={form.team_score} onChange={e => set('team_score', +e.target.value)} min={0} max={25} /></FormGroup>
            <FormGroup label="Enemy score"><input type="number" value={form.enemy_score} onChange={e => set('enemy_score', +e.target.value)} min={0} max={25} /></FormGroup>
            <FormGroup label="Rank"><select value={form.rank ?? 'Gold'} onChange={e => set('rank', e.target.value)}>{RANKS.map(r => <option key={r}>{r}</option>)}</select></FormGroup>
          </div>
        </div>

        {/* Stats */}
        <div style={sectionStyle}>
          <div style={sectionTitleStyle}>Performance stats</div>
          <div style={gridStyle}>
            <FormGroup label="ACS"><input type="number" value={form.acs} onChange={e => set('acs', +e.target.value)} min={0} /></FormGroup>
            <FormGroup label="Kills"><input type="number" value={form.kills} onChange={e => set('kills', +e.target.value)} min={0} /></FormGroup>
            <FormGroup label="Deaths"><input type="number" value={form.deaths} onChange={e => set('deaths', +e.target.value)} min={0} /></FormGroup>
            <FormGroup label="Assists"><input type="number" value={form.assists} onChange={e => set('assists', +e.target.value)} min={0} /></FormGroup>
          </div>
        </div>

        {/* Death Breakdown */}
        <div style={sectionStyle}>
          <div style={{ ...sectionTitleStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Death breakdown</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, color: totalEntered === form.deaths ? 'var(--green)' : totalEntered > form.deaths ? 'var(--red)' : 'var(--amber)' }}>
              {totalEntered} / {form.deaths} deaths entered
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {DEATH_CATEGORIES.map(cat => (
              <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                <div style={{ flex: 1, fontSize: 13, color: 'var(--text-2)' }}>{DEATH_CATEGORY_LABELS[cat]}</div>
                <input
                  type="number" min={0} value={deathCounts[cat]}
                  onChange={e => setDeath(cat, +e.target.value)}
                  style={{ width: 64, textAlign: 'center' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Round Notes */}
        <div style={sectionStyle}>
          <div style={sectionTitleStyle}>Round notes</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormGroup label="One good round"><textarea value={form.good_round_note ?? ''} onChange={e => set('good_round_note', e.target.value)} placeholder="What went right? Why did it work?" /></FormGroup>
            <FormGroup label="One thrown round"><textarea value={form.thrown_round_note ?? ''} onChange={e => set('thrown_round_note', e.target.value)} placeholder="What went wrong? What was the error?" /></FormGroup>
          </div>
          <div style={{ marginTop: 12 }}>
            <FormGroup label="Main repeated mistake"><textarea value={form.repeat_mistake_note ?? ''} onChange={e => set('repeat_mistake_note', e.target.value)} placeholder="Pattern you noticed across multiple rounds..." /></FormGroup>
          </div>
          <div style={{ marginTop: 12 }}>
            <FormGroup label="Match notes"><textarea value={form.match_notes ?? ''} onChange={e => set('match_notes', e.target.value)} placeholder="Mental state, context, general observations..." /></FormGroup>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Btn variant="primary" onClick={handleSubmit} disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving...' : '✓ Save Match Review'}
          </Btn>
          <Btn onClick={() => { setForm({ date: today, map: 'Haven', agent: 'Sova', role: 'Initiator', game_mode: 'Competitive', result: 'LOSS', team_score: 10, enemy_score: 13, acs: 180, kills: 14, deaths: 16, assists: 4, rank: 'Gold', warmup_completed: false }); setDeathCounts(initDeaths()) }}>
            Clear
          </Btn>
        </div>
      </Card>
    </div>
  )
}
