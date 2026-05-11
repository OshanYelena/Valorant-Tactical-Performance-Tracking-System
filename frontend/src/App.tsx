import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import AddMatch from './pages/AddMatch'
import History from './pages/History'
import Analytics from './pages/Analytics'
import WeeklyFocusPage from './pages/WeeklyFocus'
import CoachingPage from './pages/Coaching'
import DailyTraining from './pages/DailyTraining'
import WeeklyPlanPage from './pages/WeeklyPlan'
import TacticalLibrary from './pages/TacticalLibrary'
import { PreMatchPage, PostMatchPage } from './pages/MatchChecklists'

const NAV_SECTIONS = [
  {
    label: 'Performance',
    items: [
      { path: '/', label: 'Dashboard', exact: true },
      { path: '/add', label: '+ Add Match' },
      { path: '/history', label: 'History' },
      { path: '/analytics', label: 'Analytics' },
      { path: '/focus', label: 'Weekly Focus' },
    ]
  },
  {
    label: 'Training',
    items: [
      { path: '/coaching', label: 'Coaching Program' },
      { path: '/training', label: 'Daily Training' },
      { path: '/weekly-plan', label: 'Weekly Plan' },
      { path: '/library', label: 'Tactical Library' },
    ]
  },
  {
    label: 'Match Prep',
    items: [
      { path: '/pre-match', label: 'Pre-Match' },
      { path: '/post-match', label: 'Post-Match' },
    ]
  },
]

const linkStyle = (isActive: boolean): React.CSSProperties => ({
  display: 'block', padding: '8px 20px', fontSize: 13,
  color: isActive ? 'var(--text)' : 'var(--text-2)',
  background: isActive ? 'var(--bg-card2)' : 'transparent',
  borderLeft: isActive ? '2px solid var(--red)' : '2px solid transparent',
  transition: 'all 0.15s',
  fontWeight: isActive ? 500 : 400,
})

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <nav style={{
          width: 210, flexShrink: 0, background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)', padding: '24px 0',
          display: 'flex', flexDirection: 'column', overflowY: 'auto',
        }}>
          <div style={{ padding: '0 20px 20px', borderBottom: '1px solid var(--border)', marginBottom: 12 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--red)', letterSpacing: '0.06em' }}>VTPT</div>
            <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>Tactical Tracker</div>
          </div>

          {NAV_SECTIONS.map(section => (
            <div key={section.label} style={{ marginBottom: 8 }}>
              <div style={{ padding: '8px 20px 4px', fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                {section.label}
              </div>
              {section.items.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={'exact' in item}
                  style={({ isActive }) => linkStyle(isActive)}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <main style={{ flex: 1, overflow: 'auto', padding: '28px 32px' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddMatch />} />
            <Route path="/history" element={<History />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/focus" element={<WeeklyFocusPage />} />
            <Route path="/coaching" element={<CoachingPage />} />
            <Route path="/training" element={<DailyTraining />} />
            <Route path="/weekly-plan" element={<WeeklyPlanPage />} />
            <Route path="/library" element={<TacticalLibrary />} />
            <Route path="/pre-match" element={<PreMatchPage />} />
            <Route path="/post-match" element={<PostMatchPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
