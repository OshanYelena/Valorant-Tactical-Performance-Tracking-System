import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTrends, getMapBreakdown, getAgentBreakdown } from '../services/api'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts'
import { SectionTitle, Card, LoadingSpinner, EmptyState } from '../components/ui'
import { DEATH_CATEGORY_LABELS, CHART_COLORS, DEATH_COLORS } from '../types/constants'
import type { DeathCategory } from '../types'

type Tab = 'trends' | 'maps' | 'agents' | 'mistakes'

const tooltipStyle = {
  background: '#1e1f23', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 8, fontSize: 12, color: '#f0f0f2',
}

export default function Analytics() {
  const [tab, setTab] = useState<Tab>('trends')

  const { data: trends, isLoading: loadingT } = useQuery({ queryKey: ['trends'], queryFn: getTrends })
  const { data: maps, isLoading: loadingM } = useQuery({ queryKey: ['maps'], queryFn: getMapBreakdown })
  const { data: agents, isLoading: loadingA } = useQuery({ queryKey: ['agents'], queryFn: getAgentBreakdown })

  const tabStyle = (active: boolean) => ({
    padding: '8px 16px', background: active ? 'var(--bg-card2)' : 'transparent',
    border: '1px solid', borderColor: active ? 'var(--border-hover, rgba(255,255,255,0.16))' : 'transparent',
    borderRadius: 7, color: active ? 'var(--text)' : 'var(--text-2)',
    fontSize: 13, fontWeight: active ? 500 : 400, cursor: 'pointer',
  })

  // Prepare mistake category data (aggregate all matches)
  const mistakeData = trends ? (() => {
    const aggr: Record<string, number> = {}
    trends.mistake_trends.forEach(mt => {
      aggr[mt.label] = mt.points.reduce((s, p) => s + p.value, 0)
    })
    return Object.entries(aggr)
      .map(([label, total]) => ({ label, total }))
      .filter(d => d.total > 0)
      .sort((a, b) => b.total - a.total)
  })() : []

  return (
    <div>
      <SectionTitle>Analytics</SectionTitle>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {(['trends', 'maps', 'agents', 'mistakes'] as Tab[]).map(t => (
          <button key={t} style={tabStyle(tab === t)} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'trends' && (
        <div>
          {loadingT ? <LoadingSpinner /> : !trends?.acs_trend.length ? <EmptyState message="No match data yet." /> : (
            <>
              <Card title="ACS over time" style={{ marginBottom: 16 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={trends.acs_trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="value" name="ACS" stroke={CHART_COLORS.blue} strokeWidth={2} dot={{ fill: CHART_COLORS.blue, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
              <Card title="Deaths per match">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={trends.deaths_trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="value" name="Deaths" stroke={CHART_COLORS.red} strokeWidth={2} dot={{ fill: CHART_COLORS.red, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </>
          )}
        </div>
      )}

      {tab === 'mistakes' && (
        <Card title="Death category totals (all matches)">
          {!mistakeData.length ? <EmptyState message="No death breakdown data yet." /> : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={mistakeData} margin={{ bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9a9a9e' }} angle={-35} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="total" name="Deaths" radius={[4, 4, 0, 0]}>
                  {mistakeData.map((entry, i) => (
                    <Cell key={i} fill={CHART_COLORS.red} opacity={1 - i * 0.07} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      )}

      {tab === 'maps' && (
        <div>
          {loadingM ? <LoadingSpinner /> : !maps?.length ? <EmptyState message="No map data yet." /> : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12, marginBottom: 20 }}>
                {maps.map(m => (
                  <Card key={m.map}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{m.map}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
                      <div><span style={{ color: 'var(--text-3)' }}>Matches:</span> <strong>{m.total_matches}</strong></div>
                      <div><span style={{ color: 'var(--text-3)' }}>Win rate:</span> <strong style={{ color: m.wins / m.total_matches > 0.5 ? 'var(--green)' : 'var(--red)' }}>{Math.round(m.wins / m.total_matches * 100)}%</strong></div>
                      <div><span style={{ color: 'var(--text-3)' }}>Avg ACS:</span> <strong>{m.avg_acs}</strong></div>
                      <div><span style={{ color: 'var(--text-3)' }}>Avg deaths:</span> <strong style={{ color: 'var(--red)' }}>{m.avg_deaths}</strong></div>
                    </div>
                    {m.top_mistake && (
                      <div style={{ marginTop: 10, fontSize: 11, background: 'rgba(186,117,23,0.1)', color: 'var(--amber)', padding: '4px 10px', borderRadius: 20, display: 'inline-block' }}>
                        Top issue: {DEATH_CATEGORY_LABELS[m.top_mistake as DeathCategory]}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
              <Card title="Avg deaths by map">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={maps.map(m => ({ map: m.map, deaths: m.avg_deaths, wr: Math.round(m.wins / m.total_matches * 100) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="map" tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9a9a9e' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="deaths" name="Avg deaths" fill={CHART_COLORS.red} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </>
          )}
        </div>
      )}

      {tab === 'agents' && (
        <div>
          {loadingA ? <LoadingSpinner /> : !agents?.length ? <EmptyState message="No agent data yet." /> : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12, marginBottom: 20 }}>
                {agents.map(a => (
                  <Card key={a.agent}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{a.agent}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
                      <div><span style={{ color: 'var(--text-3)' }}>Matches:</span> <strong>{a.total_matches}</strong></div>
                      <div><span style={{ color: 'var(--text-3)' }}>Win rate:</span> <strong style={{ color: a.wins / a.total_matches > 0.5 ? 'var(--green)' : 'var(--red)' }}>{Math.round(a.wins / a.total_matches * 100)}%</strong></div>
                      <div><span style={{ color: 'var(--text-3)' }}>Avg ACS:</span> <strong>{a.avg_acs}</strong></div>
                      <div><span style={{ color: 'var(--text-3)' }}>Avg deaths:</span> <strong>{a.avg_deaths}</strong></div>
                    </div>
                    {a.top_mistake && (
                      <div style={{ marginTop: 10, fontSize: 11, background: 'rgba(127,119,221,0.1)', color: 'var(--purple)', padding: '4px 10px', borderRadius: 20, display: 'inline-block' }}>
                        {DEATH_CATEGORY_LABELS[a.top_mistake as DeathCategory]}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
