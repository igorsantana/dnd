import { useState, type CSSProperties } from 'react'
import { BackArrowIcon, DiscreteScrollBox } from '../ui'
import { DancingSkeleton } from './DancingSkeleton'
import { FireballEffect } from './FireballEffect'
import { MageCaster } from './MageCaster'
import { PsychedelicWizard } from '../PsychedelicWizard'
import { i18n } from '../../i18n'

interface InspirationScreenProps {
  onBack: () => void
}

interface AchievementItem {
  icon: string
  schoolColor: string
  isNew?: boolean
}

const ACHIEVEMENTS: AchievementItem[] = [
  { icon: '🏰', schoolColor: '#ffe066' },
  { icon: '🌀', schoolColor: '#c46bff' },
  { icon: '🌿', schoolColor: '#7dff65' },
  { icon: '🍺', schoolColor: '#ffaa33' },
  { icon: '🧝', schoolColor: '#55f7ff' },
  { icon: '💀', schoolColor: '#ff4d6d' },
  { icon: '⚡', schoolColor: '#ffe066' },
  { icon: '🌿', schoolColor: '#55f7ff' },
  { icon: '🔥', schoolColor: '#ff6600' },
  { icon: '⏳', schoolColor: '#c46bff' },
  { icon: '🪓', schoolColor: '#ffe066', isNew: true },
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
      </g>
      <circle cx="120" cy="120" r="16" fill="none" stroke="#ffe066" strokeWidth="2" opacity="0.85" />
      <circle cx="120" cy="120" r="5" fill="#55f7ff" opacity="0.95" />
    </svg>
  )
}

/* --- Community CC0 Pixnote / Tessarune-Style Chomping Pixel Mimic Chest Easter Egg --- */
function PixelMimicChest({
  chomping,
  onTrigger,
}: {
  chomping: boolean
  onTrigger: () => void
}) {
  return (
    <button
      type="button"
      onClick={onTrigger}
      className={`mimic-chest-btn ${chomping ? 'is-chomping' : ''}`}
      title={i18n.recap.mimicTitle}
    >
      <svg viewBox="0 0 24 24" width="38" height="38" shapeRendering="crispEdges" aria-hidden="true">
        <g className="mimic-lid">
          <rect x="3" y="4" width="18" height="6" fill="#78350f" />
          <rect x="4" y="3" width="16" height="2" fill="#92400e" />
          <rect x="3" y="8" width="18" height="2" fill="#f59e0b" />
          {chomping && (
            <>
              <rect x="6" y="5" width="2" height="2" fill="#fef08a" />
              <rect x="16" y="5" width="2" height="2" fill="#fef08a" />
            </>
          )}
        </g>

        <rect x="4" y="10" width="16" height="5" fill="#1e0924" />
        <rect x="5" y="10" width="2" height="2" fill="#ffffff" />
        <rect x="9" y="10" width="2" height="2" fill="#ffffff" />
        <rect x="13" y="10" width="2" height="2" fill="#ffffff" />
        <rect x="17" y="10" width="2" height="2" fill="#ffffff" />
        {chomping && (
          <>
            <rect x="10" y="11" width="5" height="6" fill="#ec4899" />
            <rect x="12" y="14" width="5" height="4" fill="#f472b6" />
          </>
        )}

        <rect x="3" y="14" width="18" height="7" fill="#78350f" />
        <rect x="3" y="14" width="18" height="2" fill="#f59e0b" />
        <rect x="10" y="13" width="4" height="4" fill="#fde047" />
      </svg>
    </button>
  )
}

export function InspirationScreen({ onBack }: InspirationScreenProps) {
  const [mimicChomp, setMimicChomp] = useState(false)
  const [surgeIndex, setSurgeIndex] = useState<number | null>(null)
  const t = i18n.recap

  function triggerMimicAndSurge() {
    setMimicChomp(true)
    setSurgeIndex((prev) => ((prev ?? -1) + 1) % t.surges.length)
    setTimeout(() => setMimicChomp(false), 1400)
  }

  return (
    <div className="app-shell party-page bag-page bag-page--B recap-page-v2 recap-page--B">
      <PsychedelicWizard mode="recap" />

      {/* Unified Bento Header */}
      <header className="bag-header-v2">
        <div className="bag-header-brand">
          <img src="/sprites/recap-news.png" alt="" className="bag-header-sprite" />
          <div>
            <h1 className="snes-container-title has-galaxy-underline bag-v2-title">
              {t.title}
            </h1>
            <p className="sheet-v2-submeta text-ocean-color">
              ✦ {t.subtitle} ✦
            </p>
          </div>
        </div>

        <div className="bag-header-actions">
          <PixelMimicChest chomping={mimicChomp} onTrigger={triggerMimicAndSurge} />
          <div className="recap-caster-mini" aria-hidden="true">
            <MageCaster />
            <FireballEffect className="inspiration-mini-fireball" />
          </div>
          <button
            type="button"
            onClick={onBack}
            className="bag-icon-btn bag-icon-btn--danger"
            title={t.back}
            aria-label={t.back}
          >
            <BackArrowIcon />
          </button>
        </div>
      </header>

      {surgeIndex !== null && (
        <div className="notes-invisible-ink-banner" role="status">
          <span>{t.surges[surgeIndex]}</span>
        </div>
      )}

      {/* DESIGN B: Tavern Herald Broadsheet (3-Column Gazette) */}
      <div className="sheet-bento-grid-a">
        <section className="bag-b-col bag-b-col--boi">
          <div className="bag-b-col-head">
            <h2 className="text-sunshine-color bag-b-col-title">🔮 {t.nextSession}</h2>
          </div>
          <DiscreteScrollBox variant="boi">
            <div className="recap-v2-card recap-v2-card--divination">
              <ArcaneSigilSvg className="recap-v2-sigil-bg" />
              <div className="recap-v2-session-rows">
                <div className="bag-v2-item">
                  <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">📅 {t.date}</span>
                  <span className="bag-v2-item-name">{t.dateValue}</span>
                </div>
                <div className="bag-v2-item">
                  <span className="bag-v2-qty-badge">🧭 {t.whereStopped}</span>
                  <span className="bag-v2-item-name" style={{ whiteSpace: 'normal' }}>
                    {t.whereStoppedValue}
                  </span>
                </div>
              </div>
            </div>
          </DiscreteScrollBox>
        </section>

        <section className="bag-b-col bag-b-col--magic">
          <div className="bag-b-col-head">
            <h2 className="text-plumber-color bag-b-col-title">💀 {t.memorial}</h2>
          </div>
          <DiscreteScrollBox variant="magic">
            <div className="recap-v2-card recap-v2-card--necromancy">
              <div className="recap-v2-skeletons">
                <DancingSkeleton className="inspiration-skeleton" delay={0} />
                <DancingSkeleton className="inspiration-skeleton" flip delay={0.15} />
                <DancingSkeleton className="inspiration-skeleton" delay={0.3} />
              </div>
              <p className="text-plumber-color recap-v2-rip">{t.rip}</p>
              <p className="text-nature-color recap-v2-rip-sub">
                {t.ripSub}
              </p>
            </div>
          </DiscreteScrollBox>
        </section>

        <section className="bag-b-col bag-b-col--common">
          <div className="bag-b-col-head">
            <div className="bag-b-title-group">
              <h2 className="text-ocean-color bag-b-col-title">✨ {t.feats}</h2>
              <span className="bag-b-count">{ACHIEVEMENTS.length}</span>
            </div>
          </div>
          <DiscreteScrollBox variant="common">
            <div className="bag-v2-list">
              {ACHIEVEMENTS.map((item, index) => (
                <div
                  key={index}
                  className={`bag-v2-item ${item.isNew ? 'bag-v2-item--magic' : ''}`}
                  style={{ '--feat-color': item.schoolColor } as CSSProperties}
                >
                  <span className="bag-v2-qty-badge" style={{ borderColor: item.schoolColor, color: item.schoolColor }}>
                    {item.icon}
                  </span>
                  <span className="bag-v2-item-name" title={t.achievements[index]}>
                    {t.achievements[index]}
                  </span>
                  {item.isNew && <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">{t.newTag}</span>}
                </div>
              ))}
            </div>
          </DiscreteScrollBox>
        </section>
      </div>
    </div>
  )
}
