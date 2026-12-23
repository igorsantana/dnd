import { useEffect, useState } from 'react'
import { i18n, useLang } from './i18n'
import { getSessionRole, type AuthRole } from './lib/auth'
import { LoginGate } from './components/LoginGate'
import { PlayerSheet } from './components/PlayerSheet'
import { AdminPanel } from './components/AdminPanel'
import { StarryNightBackground } from './components/StarryNightBackground'
import { LanguageToggle } from './components/LanguageToggle'

export default function App() {
  const [role, setRole] = useState<AuthRole | null>(getSessionRole)
  // Subscribing here re-renders the whole tree when the language changes.
  const lang = useLang()

  useEffect(() => {
    document.title = i18n.appTitle
  }, [lang])

  return (
    <>
      <StarryNightBackground />
      <LanguageToggle />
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
