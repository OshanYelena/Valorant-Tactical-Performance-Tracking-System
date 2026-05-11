import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTacticalConcepts } from '../services/api'
import { SectionTitle, LoadingSpinner, EmptyState } from '../components/ui'
import { DEATH_CATEGORY_LABELS } from '../types/constants'
import type { DeathCategory } from '../types'

export default function TacticalLibrary() {
  const [selected, setSelected] = useState<string | null>(null)
  const { data: concepts, isLoading } = useQuery({ queryKey: ['concepts'], queryFn: getTacticalConcepts })

  if (isLoading) return <LoadingSpinner />
  if (!concepts?.length) return <EmptyState message="No tactical concepts loaded." />

  const selectedConcept = concepts.find(c => c.id === selected)

  return (
    <div>
      <SectionTitle>Tactical Library</SectionTitle>
      <p style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 24 }}>
        Core tactical concepts mapped to your mistakes. Study these to convert pattern awareness into applied decisions.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '280px 1fr' : '1fr', gap: 16 }}>
        {/* Concept list */}
        <div>
          {concepts.map(c => (
            <div
              key={c.id}
              onClick={() => setSelected(selected === c.id ? null : c.id)}
              style={{
                background: selected === c.id ? 'var(--bg-card2)' : 'var(--bg-card)',
                border: '1px solid', borderColor: selected === c.id ? 'rgba(226,75,74,0.35)' : 'var(--border)',
                borderRadius: 10, padding: '14px 16px', marginBottom: 10, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{c.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{c.phase ?? 'All phases'}</div>
              {c.related_mistakes.length > 0 && (
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
                  {c.related_mistakes.slice(0, 3).map((m, i) => (
                    <span key={i} style={{ fontSize: 10, background: 'rgba(226,75,74,0.1)', color: 'var(--red)', padding: '2px 8px', borderRadius: 20 }}>
                      {DEATH_CATEGORY_LABELS[m as DeathCategory] ?? m}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Detail panel */}
        {selectedConcept && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '24px 28px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{selectedConcept.name}</div>
            <div style={{ fontSize: 12, color: 'var(--red)', marginBottom: 20 }}>{selectedConcept.phase}</div>

            {selectedConcept.explanation && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Explanation</div>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text)' }}>{selectedConcept.explanation}</p>
              </div>
            )}

            {selectedConcept.example && (
              <div style={{ marginBottom: 20, background: 'rgba(55,138,221,0.06)', border: '1px solid rgba(55,138,221,0.15)', borderRadius: 8, padding: '14px 16px' }}>
                <div style={{ fontSize: 11, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Example</div>
                <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)' }}>{selectedConcept.example}</p>
              </div>
            )}

            {selectedConcept.practice_task && (
              <div style={{ marginBottom: 20, background: 'rgba(99,153,34,0.07)', border: '1px solid rgba(99,153,34,0.2)', borderRadius: 8, padding: '14px 16px' }}>
                <div style={{ fontSize: 11, color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Practice drill</div>
                <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)' }}>{selectedConcept.practice_task}</p>
              </div>
            )}

            {selectedConcept.related_mistakes.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Related mistakes</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {selectedConcept.related_mistakes.map((m, i) => (
                    <span key={i} style={{ fontSize: 12, background: 'rgba(226,75,74,0.1)', color: 'var(--red)', padding: '4px 12px', borderRadius: 20 }}>
                      {DEATH_CATEGORY_LABELS[m as DeathCategory] ?? m}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
