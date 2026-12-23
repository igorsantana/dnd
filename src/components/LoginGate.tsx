import { useState, type FormEvent } from 'react'
import Particles, { ParticlesProvider } from '@tsparticles/react'
import type { Engine, ISourceOptions } from '@tsparticles/engine'
import { loadSlim } from '@tsparticles/slim'
import { authenticate, setSessionRole, type AuthRole } from '../lib/auth'
import { i18n } from '../i18n'
import { KeyEnterIcon } from './ui'
import { PsychedelicWizard } from './PsychedelicWizard'

const LOGIN_PARTICLES: ISourceOptions = {
  fullScreen: { enable: false },
  fpsLimit: 60,
  detectRetina: true,
  particles: {
    number: {
      value: 20,
      density: { enable: false },
    },
    color: {
      value: ['#ff3f91', '#ffe066', '#55f7ff', '#7dff65', '#c46bff'],
    },
    shape: {
      type: ['circle', 'star'],
    },
    opacity: {
      value: { min: 0.25, max: 0.9 },
      animation: {
        enable: true,
        speed: 1.6,
        sync: false,
      },
    },
    size: {
      value: { min: 1, max: 3.5 },
      animation: {
        enable: true,
        speed: 2.5,
        sync: false,
      },
    },
    move: {
      enable: true,
      speed: { min: 0.2, max: 0.7 },
      direction: 'none',
      random: true,
      straight: false,
      outModes: { default: 'bounce' },
    },
  },
}

async function initializeLoginParticles(engine: Engine) {
  await loadSlim(engine)
}

/* --- Community CC0 DCSS-Style 32x32 Pixel Beholder Easter Egg --- */
function PixelBeholderGuardian({
  pupilOffset,
  alertState,
  onPoke,
}: {
  pupilOffset: number
  alertState: 'idle' | 'ray' | 'wink'
  onPoke: () => void
}) {
  const px = Math.max(-2, Math.min(2, pupilOffset))
  return (
    <button
      type="button"
      onClick={onPoke}
      className={`beholder-guardian is-${alertState}`}
      title={i18n.ui.beholderTitle}
    >
      <svg
        viewBox="0 0 32 32"
        width="56"
        height="56"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="6" y="3" width="2" height="5" fill="#7c2d87" />
        <rect x="5" y="1" width="4" height="3" fill="#ffe066" />
        <rect x="6" y="2" width="2" height="1" fill="#111" />

        <rect x="13" y="1" width="2" height="6" fill="#7c2d87" />
        <rect x="12" y="0" width="4" height="3" fill="#55f7ff" />
        <rect x="13" y="1" width="2" height="1" fill="#111" />

        <rect x="19" y="2" width="2" height="5" fill="#7c2d87" />
        <rect x="18" y="0" width="4" height="3" fill="#7dff65" />
        <rect x="19" y="1" width="2" height="1" fill="#111" />

        <rect x="24" y="4" width="2" height="5" fill="#7c2d87" />
        <rect x="24" y="2" width="4" height="3" fill="#ff3f91" />
        <rect x="25" y="3" width="2" height="1" fill="#111" />

        <rect x="7" y="7" width="18" height="18" fill="#5b2069" />
        <rect x="5" y="9" width="22" height="14" fill="#6d287d" />
        <rect x="8" y="6" width="16" height="2" fill="#8b35a0" />

        {alertState === 'wink' ? (
          <rect x="10" y="14" width="12" height="2" fill="#ffe066" />
        ) : (
          <>
            <rect x="10" y="10" width="12" height="9" fill="#f8fafc" />
            <rect
              x={13 + px}
              y="12"
              width="6"
              height="5"
              fill={alertState === 'ray' ? '#ff2a55' : '#22c55e'}
            />
            <rect x={15 + px} y="13" width="2" height="3" fill="#050505" />
            <rect x={14 + px} y="12" width="1" height="1" fill="#ffffff" />
          </>
        )}

        <rect x="8" y="20" width="16" height="4" fill="#1e0924" />
        <rect x="9" y="20" width="2" height="2" fill="#ffffff" />
        <rect x="13" y="20" width="2" height="2" fill="#ffffff" />
        <rect x="17" y="20" width="2" height="2" fill="#ffffff" />
        <rect x="21" y="20" width="2" height="2" fill="#ffffff" />
        <rect x="11" y="22" width="2" height="2" fill="#ffffff" />
        <rect x="15" y="22" width="2" height="2" fill="#ffffff" />
        <rect x="19" y="22" width="2" height="2" fill="#ffffff" />

        {alertState === 'ray' && (
          <>
            <rect x="14" y="15" width="4" height="16" fill="#7dff65" fillOpacity="0.85" />
            <rect x="15" y="15" width="2" height="17" fill="#ffffff" />
          </>
        )}
      </svg>
    </button>
  )
}

function LoginMinotaur() {
  return (
    <div className="login-minotaur-scene" aria-hidden="true">
      <Particles
        id="login-minotaur-particles"
        className="login-minotaur-particles"
        options={LOGIN_PARTICLES}
      />
      <img className="login-minotaur" src="/sprites/minotaur-dance.gif" alt="" />
    </div>
  )
}

export function LoginGate({ onLogin }: { onLogin: (role: AuthRole) => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [beholderAlert, setBeholderAlert] = useState<'idle' | 'ray' | 'wink'>('idle')
  const [beholderQuoteIndex, setBeholderQuoteIndex] = useState<number | null>(null)

  const pupilOffset = (password.length % 5) - 2

  function triggerBeholderPoke() {
    setBeholderAlert('ray')
    setBeholderQuoteIndex(Math.floor(Math.random() * i18n.ui.beholderQuotes.length))
    setTimeout(() => setBeholderAlert('idle'), 1100)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const role = authenticate(password)
    if (!role) {
      setError(true)
      setBeholderAlert('ray')
      setTimeout(() => setBeholderAlert('idle'), 1200)
      return
    }
    setBeholderAlert('wink')
    setSessionRole(role)
    onLogin(role)
  }

  return (
    <ParticlesProvider init={initializeLoginParticles}>
      <div className="app-shell login-page login-page--A">
        <PsychedelicWizard mode="login" />

        {/* DESIGN A: Compact Obsidian Altar (Centered Bento Vault) */}
        <div className="login-bento-a">
          <div className="login-bento-card login-bento-card--main">
            <div className="login-bento-head">
              <div className="login-bento-title-wrap">
                <span className="login-kicker">✦ {i18n.ui.vaultKicker}</span>
                <h1 className="snes-container-title has-sunshine-underline login-v2-title">
                  {i18n.appTitle}
                </h1>
              </div>
              <PixelBeholderGuardian
                pupilOffset={pupilOffset}
                alertState={beholderAlert}
                onPoke={triggerBeholderPoke}
              />
            </div>

            <div className="login-session-banner">
              <span className="login-danger-symbol" aria-hidden="true" />
              <span>{i18n.login.nextSession}</span>
              <span className="login-danger-symbol" aria-hidden="true" />
            </div>

            <p className="login-rumor-v2">{beholderQuoteIndex !== null ? i18n.ui.beholderQuotes[beholderQuoteIndex] : i18n.login.rumor}</p>

            <LoginMinotaur />

            <form onSubmit={handleSubmit} className="login-v2-form">
              <label htmlFor="password-a" className="login-v2-label">
                {i18n.login.password}
              </label>
              <div className="login-v2-input-row">
                <div className={`snes-input login-input ${error ? 'is-error' : ''}`}>
                  <input
                    id="password-a"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setError(false)
                    }}
                    placeholder={i18n.login.passwordPlaceholder}
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="bag-icon-btn bag-icon-btn--amber login-icon-submit"
                  title={i18n.login.enter}
                  aria-label={i18n.login.enter}
                >
                  <KeyEnterIcon />
                </button>
              </div>
              {error && (
                <p className="text-plumber-color login-error" role="alert">
                  {i18n.login.error}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </ParticlesProvider>
  )
}
