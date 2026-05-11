import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import AddMatch from './pages/AddMatch'
import History from './pages/History'
import Analytics from './pages/Analytics'
import WeeklyFocusPage from './pages/WeeklyFocus'

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', exact: true },
  { path: '/add', label: '+ Add Match' },
  { path: '/history', label: 'History' },
  { path: '/analytics', label: 'Analytics' },
  { path: '/focus', label: 'Weekly Focus' },
]

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <nav style={{
          width: 200, flexShrink: 0, background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)', padding: '24px 0',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ padding: '0 20px 24px', borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--red)', letterSpacing: '0.06em' }}>VTPT</div>
            <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>Tactical Tracker</div>
          </div>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              style={({ isActive }) => ({
                display: 'block', padding: '10px 20px', fontSize: 13,
                color: isActive ? 'var(--text)' : 'var(--text-2)',
                background: isActive ? 'var(--bg-card2)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--red)' : '2px solid transparent',
                transition: 'all 0.15s',
                fontWeight: isActive ? 500 : 400,
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <main style={{ flex: 1, overflow: 'auto', padding: '28px 32px' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddMatch />} />
            <Route path="/history" element={<History />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/focus" element={<WeeklyFocusPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
