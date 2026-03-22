import { useState } from 'react'
import CheckIn from './CheckIn'
import Dashboard from './Dashboard'

type Screen = 'checkin' | 'dashboard'

export default function App() {
  const [screen, setScreen] = useState<Screen>('checkin')
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {screen === 'checkin' ? (
          <CheckIn onSubmitted={() => { setRefreshKey(k => k + 1); setScreen('dashboard') }} />
        ) : (
          <Dashboard key={refreshKey} />
        )}
      </div>
      <nav style={{
        display: 'flex',
        borderTop: '1px solid var(--border)',
        background: 'var(--surface)',
        padding: '8px 0',
        paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
      }}>
        <NavButton active={screen === 'checkin'} onClick={() => setScreen('checkin')}>
          Check-in
        </NavButton>
        <NavButton active={screen === 'dashboard'} onClick={() => setScreen('dashboard')}>
          Dashboard
        </NavButton>
      </nav>
    </div>
  )
}

function NavButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        background: 'none',
        border: 'none',
        color: active ? 'var(--amber)' : 'var(--text-dim)',
        fontSize: '13px',
        fontWeight: active ? 700 : 500,
        padding: '6px',
        cursor: 'pointer',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
      }}
    >
      {children}
    </button>
  )
}
