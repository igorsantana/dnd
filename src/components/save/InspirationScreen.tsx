import { useEffect, useState, type CSSProperties } from 'react'
import Particles, { ParticlesProvider } from '@tsparticles/react'
import type { Engine, ISourceOptions } from '@tsparticles/engine'
import { loadSlim } from '@tsparticles/slim'
import { PrimaryButton } from '../ui'
import { DancingSkeleton } from './DancingSkeleton'
import { FireballEffect } from './FireballEffect'
import { MageCaster } from './MageCaster'

interface InspirationScreenProps {
  onBack: () => void
}

const RECAP_SPELL_PARTICLES: ISourceOptions = {
  fullScreen: { enable: false },
  fpsLimit: 60,
  detectRetina: true,
  interactivity: {
    events: {
      onClick: { enable: true, mode: 'push' },
      onHover: { enable: true, mode: 'repulse' },
    },
    modes: {
      push: { quantity: 6 },
      repulse: { distance: 70, duration: 0.4 },
    },
  },
  particles: {
    number: {
      value: 44,
      density: { enable: true },
    },
    color: {
      value: ['#ffe066', '#55f7ff', '#c46bff', '#7dff65', '#ff3f91', '#ff7733'],
    },
    shape: {
      type: ['star', 'circle'],
    },
    opacity: {
      value: { min: 0.2, max: 0.95 },
      animation: {
        enable: true,
        speed: 1.8,
        sync: false,
      },
    },
    size: {
      value: { min: 1.2, max: 4.5 },
      animation: {
        enable: true,
        speed: 2.5,
        sync: false,
      },
    },
    move: {
      enable: true,
      speed: { min: 0.25, max: 1.1 },
      direction: 'top',
      random: true,
      straight: false,
      outModes: { default: 'out' },
    },
    twinkle: {
      particles: {
        enable: true,
        frequency: 0.12,
        opacity: 1,
        color: { value: '#ffffff' },
      },
    },
  },
}

async function initRecapParticles(engine: Engine) {
  await loadSlim(engine)
}

interface AchievementItem {
  icon: string
  schoolColor: string
  text: string
  isNew?: boolean
}

const ACHIEVEMENTS: AchievementItem[] = [
  { icon: '🏰', schoolColor: '#ffe066', text: 'visitaram 2 vilas' },
  { icon: '🌀', schoolColor: '#c46bff', text: 'visitaram 1 plano diferente do material' },
  { icon: '🌿', schoolColor: '#7dff65', text: 'fumaram 16.1kg de erva de halfling' },
  { icon: '🍺', schoolColor: '#ffaa33', text: 'bebaram em mais de 6 localizações diferentes' },
  { icon: '🧝', schoolColor: '#55f7ff', text: 'não encontraram as tão famosas elfas' },
  { icon: '💀', schoolColor: '#ff4d6d', text: 'tiveram uma morte na pt' },
  { icon: '⚡', schoolColor: '#ffe066', text: 'encontraram um deus' },
  { icon: '🌿', schoolColor: '#55f7ff', text: 'pularam num portal místico de druida' },
  { icon: '🔥', schoolColor: '#ff6600', text: 'mataram um mago lvl 8' },
  { icon: '⏳', schoolColor: '#c46bff', text: 'mataram o elemental do tempo' },
  { icon: '🪓', schoolColor: '#ffe066', text: 'mataram um gigante morto', isNew: true },
]

function ArcaneSigilSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="arcane-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c46bff" stopOpacity="0.32" />
          <stop offset="60%" stopColor="#55f7ff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="120" cy="120" r="112" fill="url(#arcane-glow)" />

      {/* Outer counter-rotating rune ring */}
      <g className="arcane-ring-outer">
        <circle
          cx="120"
          cy="120"
          r="104"
          fill="none"
          stroke="#55f7ff"
          strokeWidth="1.5"
          strokeDasharray="6 4 2 4"
          opacity="0.7"
        />
        <circle
          cx="120"
          cy="120"
          r="96"
          fill="none"
          stroke="#ffe066"
          strokeWidth="1"
          strokeDasharray="2 8"
          opacity="0.65"
        />
        {/* 6-pointed hexagram */}
        <polygon
          points="120,24 203,168 37,168"
          fill="none"
          stroke="#c46bff"
          strokeWidth="1.4"
          opacity="0.55"
        />
        <polygon
          points="120,216 203,72 37,72"
          fill="none"
          stroke="#55f7ff"
          strokeWidth="1.4"
          opacity="0.55"
        />
      </g>

      {/* Inner clockwise sigil ring */}
      <g className="arcane-ring-inner">
        <circle
          cx="120"
          cy="120"
          r="66"
          fill="none"
          stroke="#ffe066"
          strokeWidth="1.5"
          strokeDasharray="10 5"
          opacity="0.75"
        />
        <rect
          x="73"
          y="73"
          width="94"
          height="94"
          fill="none"
          stroke="#c46bff"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <rect
          x="73"
          y="73"
          width="94"
          height="94"
          fill="none"
          stroke="#55f7ff"
          strokeWidth="1.2"
          opacity="0.5"
          transform="rotate(45 120 120)"
        />
      </g>

      {/* Central pulsing eye/star */}
      <circle cx="120" cy="120" r="16" fill="none" stroke="#ffe066" strokeWidth="2" opacity="0.85" />
      <circle cx="120" cy="120" r="5" fill="#55f7ff" opacity="0.95" />
    </svg>
  )
}

function PsychedelicSmokePriest({
  side,
  initialDelayMs,
}: {
  side: 'left' | 'right'
  initialDelayMs: number
}) {
  const [pos, setPos] = useState(() => ({
    top: side === 'left' ? 18 : 54,
    offset: 12,
    hue: side === 'left' ? 0 : 180,
    cycle: 0,
  }))

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    const startTimer = setTimeout(() => {
      const randomize = () => {
        setPos((prev) => ({
          top: Math.floor(8 + Math.random() * 72),
          offset: Math.floor(4 + Math.random() * 28),
          hue: Math.floor(Math.random() * 360),
          cycle: prev.cycle + 1,
        }))
      }
      randomize()
      interval = setInterval(randomize, 4400)
    }, initialDelayMs)

    return () => {
      clearTimeout(startTimer)
      if (interval) clearInterval(interval)
    }
  }, [initialDelayMs])

  const smokePuffs = [0, 1, 2, 3, 4, 5, 6]

  return (
    <div
      key={pos.cycle}
      className={`psychedelic-priest-apparition is-${side}`}
      style={
        {
          top: `${pos.top}%`,
          [side]: `clamp(0.35rem, ${pos.offset * 0.12}vw, 3.5rem)`,
          '--priest-hue': `${pos.hue}deg`,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      {/* Swirling psychedelic smoke cloud */}
      <div className="psychedelic-smoke-cloud">
        {smokePuffs.map((idx) => (
          <span
            key={idx}
            className="psychedelic-smoke-puff"
            style={{ '--puff-i': idx } as CSSProperties}
          />
        ))}
      </div>

      {/* Chromatic aberration ghost layers + main prismatic sprite */}
      <div className="psychedelic-priest-figure">
        <img
          src="/sprites/high-priest-pipe.png"
          alt=""
          className="psychedelic-priest-ghost ghost-cyan"
          draggable={false}
        />
        <img
          src="/sprites/high-priest-pipe.png"
          alt=""
          className="psychedelic-priest-ghost ghost-magenta"
          draggable={false}
        />
        <div className="psychedelic-priest-main">
          <img
            src="/sprites/high-priest-pipe.png"
            alt=""
            className="psychedelic-priest-img"
            draggable={false}
          />
        </div>
      </div>
    </div>
  )
}

export function InspirationScreen({ onBack }: InspirationScreenProps) {
  const [spellBurst, setSpellBurst] = useState(0)

  const necromancyWisps = Array.from({ length: 8 }, (_, i) => i)

  return (
    <ParticlesProvider init={initRecapParticles}>
      <div className="inspiration-screen" role="dialog" aria-live="polite">
        {/* Background D&D spell & sparkle field */}
        <Particles
          id="recap-spell-particles"
          className="inspiration-particles-bg"
          options={RECAP_SPELL_PARTICLES}
        />

        {/* Ambient floating arcane runes */}
        <div className="inspiration-ambient-runes" aria-hidden="true">
          <span className="arcane-floating-rune rune-1">✦</span>
          <span className="arcane-floating-rune rune-2">🔮</span>
          <span className="arcane-floating-rune rune-3">✧</span>
          <span className="arcane-floating-rune rune-4">⚡</span>
          <span className="arcane-floating-rune rune-5">❖</span>
          <span className="arcane-floating-rune rune-6">✦</span>
        </div>

        {/* Left & Right psychedelic smoke apparitions */}
        <div className="inspiration-side-apparitions" aria-hidden="true">
          <PsychedelicSmokePriest side="left" initialDelayMs={0} />
          <PsychedelicSmokePriest side="right" initialDelayMs={2200} />
        </div>

        <div className="inspiration-screen-inner">
          {/* Top Spell Header Banner with DM Caster + Fireball Orb */}
          <div className="inspiration-spell-banner">
            <button
              type="button"
              className="inspiration-caster-btn"
              onClick={() => setSpellBurst((n) => n + 1)}
              title="Conjurar magia arcana!"
            >
              <MageCaster />
              <span className="inspiration-caster-Orb">
                <FireballEffect className="inspiration-mini-fireball" />
              </span>
            </button>
            <div className="inspiration-banner-titles">
              <span className="inspiration-spell-tag text-ocean-color">
                ✦ CRÔNICAS ARCANAS · DIVINAÇÃO ✦
              </span>
              <h1 className="snes-container-title has-galaxy-underline inspiration-main-heading">
                BOLETIM DO BOI FEROZ
              </h1>
            </div>
            <div className="inspiration-orb-badge" aria-hidden="true">
              <FireballEffect className="inspiration-mini-fireball" />
            </div>
          </div>

          {/* 1. Divination / Next Session Card */}
          <div className="inspiration-divination-stage" key={`burst-${spellBurst}`}>
            <ArcaneSigilSvg className="inspiration-arcane-sigil" />
            <span className="inspiration-corner-rune corner-tl">✦</span>
            <span className="inspiration-corner-rune corner-tr">✦</span>
            <span className="inspiration-corner-rune corner-bl">✧</span>
            <span className="inspiration-corner-rune corner-br">✧</span>

            <blockquote className="snes-blockquote has-galaxy-bg inspiration-main-quote inspiration-spell-card">
              <div className="inspiration-card-ribbon text-ocean-color">
                <span>🔮 PROFECIA DE AUGÚRIO (LVL 2)</span>
                <span className="inspiration-session-badge">SESSÃO #26</span>
              </div>
              <div className="inspiration-session text-sunshine-color">
                <p className="inspiration-session-heading">próxima sessão:</p>
                <p>
                  <span className="inspiration-field-icon">📅</span> data: <strong>20/12</strong>
                </p>
                <p>
                  <span className="inspiration-field-icon">🎲</span> numero: <strong>26</strong>
                </p>
                <p>
                  <span className="inspiration-field-icon">🧭</span> onde terminaram:{' '}
                  <span className="text-white">Escada pra tribo ou pra caverna do gigante.</span>
                </p>
              </div>
            </blockquote>
          </div>

          {/* 2. Necromancy / Memorial Stage */}
          <div className="inspiration-memorial-stage">
            <div className="inspiration-skeleton-row">
              <DancingSkeleton className="inspiration-skeleton" delay={0} />
              <DancingSkeleton className="inspiration-skeleton" flip delay={0.15} />
              <DancingSkeleton className="inspiration-skeleton" delay={0.3} />
              <DancingSkeleton className="inspiration-skeleton" flip delay={0.45} />
            </div>

            <div className="inspiration-necromancy-wrap">
              {/* Rising soul wisps */}
              <div className="inspiration-soul-wisps" aria-hidden="true">
                {necromancyWisps.map((i) => (
                  <span
                    key={i}
                    className="inspiration-soul-wisp"
                    style={
                      {
                        '--wisp-idx': i,
                        '--wisp-left': `${8 + i * 12}%`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>

              <blockquote className="snes-blockquote has-plumber-bg inspiration-memorial inspiration-necromancy-card">
                <div className="inspiration-card-ribbon text-plumber-color">
                  <span>💀 NECROMANCIA · DANÇA MACABRA</span>
                </div>
                <p className="text-plumber-color inspiration-rip">
                  <span className="inspiration-cross">†</span>
                  rip touro gay
                  <span className="inspiration-cross">†</span>
                </p>
                <p className="text-galaxy-color mt-4">2025 - 2026</p>
                <p className="text-nature-color mt-4">
                  margem norte do lago
                  <br />
                  (morreu pra bixo CR5 LOL)
                </p>
              </blockquote>
            </div>
          </div>

          {/* 3. Bardic Chronicle / Feats Log */}
          <div className="inspiration-recap-stage">
            <span className="inspiration-recap-spark inspiration-recap-spark-left">✦</span>
            <span className="inspiration-recap-spark inspiration-recap-spark-right">✦</span>
            <span className="inspiration-recap-spark inspiration-recap-spark-bl">✧</span>
            <span className="inspiration-recap-spark inspiration-recap-spark-br">✧</span>

            <blockquote className="snes-blockquote has-nature-bg inspiration-recap inspiration-chronicle-card">
              <div className="inspiration-card-ribbon text-nature-color">
                <span>✨ LENDAS &amp; FAÇANHAS · FOGO DAS FADAS</span>
                <span className="inspiration-feat-counter">{ACHIEVEMENTS.length} FEITOS</span>
              </div>
              <p className="text-nature-color inspiration-recap-title">até agora:</p>
              <ul className="inspiration-recap-list text-galaxy-color">
                {ACHIEVEMENTS.map((item, index) => (
                  <li
                    key={item.text}
                    className={`inspiration-feat-item ${item.isNew ? 'is-new-feat' : ''}`}
                    style={
                      {
                        '--feat-delay': `${index * 0.06}s`,
                        '--feat-color': item.schoolColor,
                      } as CSSProperties
                    }
                  >
                    <span className="inspiration-feat-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="inspiration-feat-text">{item.text}</span>
                    {item.isNew && <span className="inspiration-new-badge">★ NOVO!</span>}
                  </li>
                ))}
              </ul>
            </blockquote>
          </div>

          <PrimaryButton
            type="button"
            onClick={onBack}
            color="galaxy"
            className="inspiration-back-btn"
          >
            Voltar aos perfis
          </PrimaryButton>
        </div>
      </div>
    </ParticlesProvider>
  )
}
