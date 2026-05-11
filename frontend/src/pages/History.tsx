import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMatches, getMatch, deleteMatch, exportCSV, exportJSON } from '../services/api'
import { SectionTitle, Card, ResultBadge, ReviewDot, DeathBar, Btn, LoadingSpinner, EmptyState } from '../components/ui'
import { DEATH_CATEGORIES, DEATH_CATEGORY_LABELS, MAPS, AGENTS } from '../types/constants'
import type { MatchResult, DeathCategory } from '../types'

export default function History() {
  const [filterMap, setFilterMap] = useState('')
  const [filterAgent, setFilterAgent] = useState('')
  const [filterResult, setFilterResult] = useState<MatchResult | ''>('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const qc = useQueryClient()

  const { data: matches, isLoading } = useQuery({
    queryKey: ['matches', filterMap, filterAgent, filterResult],
    queryFn: () => getMatches({
      map: filterMap || undefined,
      agent: filterAgent || undefined,
      result: filterResult || undefined,
    })
  })

  const { data: detail } = useQuery({
    queryKey: ['match', selectedId],
    queryFn: () => getMatch(selectedId!),
    enabled: !!selectedId,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteMatch,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      qc.invalidateQueries({ queryKey: ['summary'] })
      setSelectedId(null)
    }
  })

  const selectStyle = {
    background: 'var(--bg-card2)', border: '1px solid var(--border)',
    color: 'var(--text)', borderRadius: 6, padding: '7px 12px', fontSize: 13,
    width: 'auto',
  }

  const maxDeaths = detail ? Math.max(...(detail.death_breakdowns?.map(d => d.count) ?? [1]), 1) : 1

  return (
    <div>
      <SectionTitle>Match History</SectionTitle>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <select style={selectStyle} value={filterMap} onChange={e => setFilterMap(e.target.value)}>
          <option value="">All maps</option>
          {MAPS.map(m => <option key={m}>{m}</option>)}
        </select>
        <select style={selectStyle} value={filterAgent} onChange={e => setFilterAgent(e.target.value)}>
          <option value="">All agents</option>
          {AGENTS.map(a => <option key={a}>{a}</option>)}
        </select>
        <select style={selectStyle} value={filterResult} onChange={e => setFilterResult(e.target.value as MatchResult | '')}>
          <option value="">All results</option>
          <option>WIN</option><option>LOSS</option><option>DRAW</option>
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Btn onClick={exportCSV}>↓ CSV</Btn>
          <Btn onClick={exportJSON}>↓ JSON</Btn>
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <Card>
          {!matches?.length ? (
            <EmptyState message="No matches found. Try changing filters or add your first match." />
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {['Date', 'Map', 'Agent', 'Result', 'Score', 'KDA', 'ACS', 'Top mistake', 'Review'].map(h => (
                    <th key={h} style={{ padding: '6px 10px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matches.map(m => (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    style={{
                      borderTop: '1px solid var(--border)', cursor: 'pointer',
                      background: selectedId === m.id ? 'var(--bg-card2)' : 'transparent',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => { if (selectedId !== m.id) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)' }}
                    onMouseLeave={e => { if (selectedId !== m.id) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                  >
                    <td style={{ padding: '10px 10px', color: 'var(--text-2)' }}>{m.date}</td>
                    <td style={{ padding: '10px 10px' }}>{m.map}</td>
                    <td style={{ padding: '10px 10px' }}>{m.agent}</td>
                    <td style={{ padding: '10px 10px' }}><ResultBadge result={m.result} /></td>
                    <td style={{ padding: '10px 10px', color: 'var(--text-2)' }}>{m.team_score}–{m.enemy_score}</td>
                    <td style={{ padding: '10px 10px' }}>{m.kills}/{m.deaths}/{m.assists}</td>
                    <td style={{ padding: '10px 10px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{m.acs}</td>
                    <td style={{ padding: '10px 10px' }}>
                      {m.top_mistake ? (
                        <span style={{ fontSize: 11, background: 'var(--amber-light)', color: 'var(--amber)', padding: '2px 8px', borderRadius: 20 }}>
                          {DEATH_CATEGORY_LABELS[m.top_mistake as DeathCategory]}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ padding: '10px 10px' }}><ReviewDot status={m.review_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      {/* Match Detail Panel */}
      {selectedId && detail && (
        <div style={{ marginTop: 24 }}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
                  {detail.map} · {detail.agent} · {detail.date}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{detail.role} · {detail.rank}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn variant="danger" onClick={() => { if (confirm('Delete this match?')) deleteMutation.mutate(detail.id) }}>
                  Delete
                </Btn>
                <Btn onClick={() => setSelectedId(null)}>✕ Close</Btn>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 20 }}>
              {[
                { label: 'Result', value: <ResultBadge result={detail.result} /> },
                { label: 'Score', value: `${detail.team_score}–${detail.enemy_score}` },
                { label: 'ACS', value: detail.acs },
                { label: 'KDA', value: `${detail.kills}/${detail.deaths}/${detail.assists}` },
                { label: 'K/D', value: (detail.kills / Math.max(detail.deaths, 1)).toFixed(2) },
              ].map(({ label, value }) => (
                <div key={label} style={{ background: 'var(--bg-card2)', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{value}</div>
                </div>
              ))}
            </div>

            {detail.death_breakdowns?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Death breakdown</div>
                {[...detail.death_breakdowns].sort((a, b) => b.count - a.count).map(bd => (
                  <DeathBar key={bd.id} category={bd.category} count={bd.count} maxCount={maxDeaths} />
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {detail.good_round_note && (
                <div style={{ background: 'rgba(99,153,34,0.08)', border: '1px solid rgba(99,153,34,0.2)', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--green)', marginBottom: 6 }}>GOOD ROUND</div>
                  <p style={{ fontSize: 13, lineHeight: 1.6 }}>{detail.good_round_note}</p>
                </div>
              )}
              {detail.thrown_round_note && (
                <div style={{ background: 'rgba(226,75,74,0.08)', border: '1px solid rgba(226,75,74,0.2)', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 6 }}>THROWN ROUND</div>
                  <p style={{ fontSize: 13, lineHeight: 1.6 }}>{detail.thrown_round_note}</p>
                </div>
              )}
              {detail.repeat_mistake_note && (
                <div style={{ background: 'rgba(186,117,23,0.08)', border: '1px solid rgba(186,117,23,0.2)', borderRadius: 8, padding: '12px 14px', gridColumn: '1/-1' }}>
                  <div style={{ fontSize: 11, color: 'var(--amber)', marginBottom: 6 }}>REPEATED MISTAKE</div>
                  <p style={{ fontSize: 13, lineHeight: 1.6 }}>{detail.repeat_mistake_note}</p>
                </div>
              )}
              {detail.match_notes && (
                <div style={{ background: 'var(--bg-card2)', borderRadius: 8, padding: '12px 14px', gridColumn: '1/-1' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 6 }}>MATCH NOTES</div>
                  <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text-2)' }}>{detail.match_notes}</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
