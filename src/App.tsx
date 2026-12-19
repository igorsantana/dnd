import { useState } from 'react'
import { getSessionRole, type AuthRole } from './lib/auth'
import { LoginGate } from './components/LoginGate'
import { PlayerSheet } from './components/PlayerSheet'
import { AdminPanel } from './components/AdminPanel'
import { StarryNightBackground } from './components/StarryNightBackground'

export default function App() {
  const [role, setRole] = useState<AuthRole | null>(getSessionRole)

  return (
    <>
      <StarryNightBackground />
      <div className="app-cosmic-content">
        {!role ? (
          <LoginGate onLogin={setRole} />
        ) : role === 'admin' ? (
          <AdminPanel onLogout={() => setRole(null)} />
        ) : (
          <PlayerSheet includeGuests={role === 'guest'} />
        )}
      </div>
    </>
  )
}
