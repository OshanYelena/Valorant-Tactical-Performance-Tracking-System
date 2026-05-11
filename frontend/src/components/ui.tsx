import type { ReactNode, CSSProperties } from 'react'
import type { DeathCategory } from '../types'
import { DEATH_CATEGORY_LABELS } from '../types/constants'

// --- MetricCard ---
interface MetricCardProps {
  label: string
  value: string | number
  sub?: string
  accent?: boolean
}
export function MetricCard({ label, value, sub, accent }: MetricCardProps) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '16px 18px',
      borderTop: accent ? '2px solid var(--red)' : undefined,
    }}>
      <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, fontFamily: 'var(--font-display)', color: 'var(--text)' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 3 }}>{sub}</div>}
    </div>
  )
}

// --- Card ---
interface CardProps { children: ReactNode; style?: CSSProperties; title?: string }
export function Card({ children, style, title }: CardProps) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '18px 20px', ...style,
    }}>
      {title && <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>{title}</div>}
      {children}
    </div>
  )
}

// --- SectionTitle ---
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 20, letterSpacing: '0.04em' }}>
      {children}
    </h1>
  )
}

// --- DeathBar ---
interface DeathBarProps { category: DeathCategory; count: number; maxCount: number }
export function DeathBar({ category, count, maxCount }: DeathBarProps) {
  const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
      <div style={{ width: 180, fontSize: 12, color: 'var(--text-2)', flexShrink: 0 }}>
        {DEATH_CATEGORY_LABELS[category]}
      </div>
      <div style={{ flex: 1, height: 6, background: 'var(--bg-card2)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--red)', borderRadius: 3, transition: 'width 0.4s ease' }} />
      </div>
      <div style={{ width: 28, textAlign: 'right', fontSize: 12, fontWeight: 500 }}>{count}</div>
    </div>
  )
}

// --- ResultBadge ---
export function ResultBadge({ result }: { result: string }) {
  return <span className={`badge badge-${result}`}>{result}</span>
}

// --- ReviewDot ---
export function ReviewDot({ status }: { status: string }) {
  const color = status === 'FULLY_REVIEWED' ? 'var(--green)' : status === 'PARTIALLY_REVIEWED' ? 'var(--amber)' : 'var(--text-3)'
  return <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, display: 'inline-block', marginLeft: 6 }} title={status} />
}

// --- Btn ---
interface BtnProps { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'outline' | 'danger'; type?: 'button' | 'submit'; disabled?: boolean; style?: CSSProperties }
export function Btn({ children, onClick, variant = 'outline', type = 'button', disabled, style }: BtnProps) {
  const styles: CSSProperties = {
    padding: '9px 18px', borderRadius: 7, fontSize: 13, fontWeight: 500,
    border: '1px solid', transition: 'all 0.15s', display: 'inline-flex',
    alignItems: 'center', gap: 6, ...style,
  }
  if (variant === 'primary') {
    Object.assign(styles, { background: 'var(--red)', borderColor: 'var(--red)', color: '#fff' })
  } else if (variant === 'danger') {
    Object.assign(styles, { background: 'transparent', borderColor: 'var(--red-dark)', color: 'var(--red)' })
  } else {
    Object.assign(styles, { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-2)' })
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={styles}>{children}</button>
  )
}

// --- FormGroup ---
interface FormGroupProps { label: string; children: ReactNode; required?: boolean }
export function FormGroup({ label, children, required }: FormGroupProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}{required && <span style={{ color: 'var(--red)', marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

// --- Grid ---
export function Grid({ children, cols = 4 }: { children: ReactNode; cols?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 12, marginBottom: 20 }}>
      {children}
    </div>
  )
}

// --- InsightItem ---
interface InsightItemProps { message: string; type: string; evidence?: Record<string, unknown> | null }
export function InsightItem({ message, type }: InsightItemProps) {
  const isGood = type === 'IMPROVEMENT_DETECTED'
  const color = isGood ? 'var(--green)' : type === 'RECURRING_MISTAKE' ? 'var(--red)' : 'var(--amber)'
  return (
    <div style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ width: 4, flexShrink: 0, background: color, borderRadius: 2 }} />
      <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{message}</p>
    </div>
  )
}

// --- EmptyState ---
export function EmptyState({ message }: { message: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-3)', fontSize: 14 }}>
      {message}
    </div>
  )
}

// --- LoadingSpinner ---
export function LoadingSpinner() {
  return (
    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)', fontSize: 13 }}>
      Loading...
    </div>
  )
}
