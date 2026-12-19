import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PowerGlitch } from 'powerglitch'

export type WizardMode =
  | 'login'      // 1. DVD Kaleidoscope Bounce + Wall Glitch Burst
  | 'profiles'   // 2. Smoke Cloud Teleportation + Rainbow Smoke Rings
  | 'bag'        // 3. Astral Anti-Gravity Sine Float + Liquid Plasma Warp
  | 'notes'      // 4. Ghostly Ultraviolet Ink-Wash Levitation + Rune Puffs
  | 'sheet'      // 5. Dimensional Rift Portal Peek + Prismatic Aura
  | 'recap'      // 6. Twin Mirror Acid Phantoms + Smoke Bursts
  | 'admin'      // 7. Omniscient DM CRT Glitch Corner Watcher

interface PsychedelicWizardProps {
  mode: WizardMode
}

const SMOKE_PUFFS = [0, 1, 2, 3, 4, 5, 6]

export function PsychedelicWizard({ mode }: PsychedelicWizardProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const bounceActorRef = useRef<HTMLDivElement>(null)
  const glitchTargetRef = useRef<HTMLDivElement>(null)

  const [teleportState, setTeleportState] = useState(() => ({
    top: 22,
    left: 6,
    side: 'left' as 'left' | 'right',
    hue: 45,
    cycle: 0,
    phase: 'materialize' as 'materialize' | 'inhale' | 'vanish',
  }))

  // Mode 1: DVD Kaleidoscope Bounce (login) & Mode 3: Sine Wave Float (bag)
  useEffect(() => {
    if (mode !== 'login' && mode !== 'bag') return
    const stage = stageRef.current
    const actor = bounceActorRef.current
    if (!stage || !actor) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let prev = performance.now()
    let x = stage.clientWidth * 0.08
    let y = stage.clientHeight * 0.14
    let vx = mode === 'login' ? 0.125 : 0.065
    let vy = mode === 'login' ? 0.095 : 0.03
    let hue = Math.floor(Math.random() * 360)
    let tick = 0

    const step = (now: number) => {
      const dt = Math.min(32, now - prev)
      prev = now
      tick += dt * 0.0025

      const maxX = Math.max(20, stage.clientWidth - actor.offsetWidth - 12)
      const maxY = Math.max(20, stage.clientHeight - actor.offsetHeight - 12)

      if (mode === 'login') {
        x += vx * dt
        y += vy * dt
        let bounced = false
        if (x <= 8 || x >= maxX) {
          x = Math.max(8, Math.min(x, maxX))
          vx *= -1
          bounced = true
        }
        if (y <= 8 || y >= maxY) {
          y = Math.max(8, Math.min(y, maxY))
          vy *= -1
          bounced = true
        }
        if (bounced) {
          hue = (hue + 75 + Math.floor(Math.random() * 60)) % 360
          actor.style.setProperty('--wiz-hue', `${hue}deg`)
          actor.classList.remove('did-bounce')
          void actor.offsetWidth
          actor.classList.add('did-bounce')
        }
      } else {
        // Mode 3 ('bag'): Anti-gravity sine float along the edges
        x += vx * dt
        if (x <= 10 || x >= maxX) {
          vx *= -1
          hue = (hue + 55) % 360
          actor.style.setProperty('--wiz-hue', `${hue}deg`)
        }
        y = Math.max(
          16,
          Math.min(
            maxY,
            stage.clientHeight * 0.5 + Math.sin(tick * 1.4) * (stage.clientHeight * 0.34),
          ),
        )
      }

      actor.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
      raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [mode])

  // PowerGlitch effect for login & admin modes
  useEffect(() => {
    if (mode !== 'login' && mode !== 'admin') return
    const target = glitchTargetRef.current
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const controls = PowerGlitch.glitch(target, {
      createContainers: false,
      playMode: 'always',
      hideOverflow: false,
      timing: {
        duration: mode === 'admin' ? 2600 : 3400,
        iterations: Infinity,
        easing: 'steps(16, end)',
      },
      glitchTimeSpan: {
        start: 0.62,
        end: 0.92,
      },
      shake: {
        velocity: 14,
        amplitudeX: 0.04,
        amplitudeY: 0.02,
      },
      slice: {
        count: 6,
        velocity: 18,
        minHeight: 0.03,
        maxHeight: 0.24,
        hueRotate: true,
      },
      pulse: {
        scale: 1.05,
      },
    })

    return () => {
      controls.stopGlitch()
      while (target.children.length > 1) {
        target.lastElementChild?.remove()
      }
    }
  }, [mode])

  // Periodic position/smoke cycle for profiles, notes, sheet, recap, admin
  useEffect(() => {
    if (mode === 'login' || mode === 'bag') return
    const intervalMs =
      mode === 'profiles'
        ? 4800
        : mode === 'notes'
          ? 5400
          : mode === 'sheet'
            ? 5000
            : mode === 'admin'
              ? 4200
              : 4400

    const timer = setInterval(() => {
      setTeleportState((prev) => {
        const nextSide = prev.side === 'left' ? 'right' : 'left'
        return {
          top: Math.floor(12 + Math.random() * 68),
          left: nextSide === 'left' ? Math.floor(1 + Math.random() * 5) : Math.floor(88 + Math.random() * 6),
          side: nextSide,
          hue: (prev.hue + 68 + Math.floor(Math.random() * 90)) % 360,
          cycle: prev.cycle + 1,
          phase: 'materialize',
        }
      })
    }, intervalMs)

    return () => clearInterval(timer)
  }, [mode])

  return (
    <div ref={stageRef} className={`psy-wizard-stage psy-wizard-stage--${mode}`} aria-hidden="true">
      {/* Shared SVG Filters for Liquid Plasma & Ultraviolet Echo */}
      <svg width="0" height="0" className="sr-only" aria-hidden="true">
        <defs>
          <filter id="wiz-plasma-warp">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035 0.06"
              numOctaves="2"
              result="warp"
            >
              <animate
                attributeName="baseFrequency"
                values="0.03 0.05;0.06 0.09;0.03 0.05"
                dur="5s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* MODE 1 ('login') & MODE 3 ('bag'): Free-roaming actor */}
      {(mode === 'login' || mode === 'bag') && (
        <div
          ref={bounceActorRef}
          className={`psy-wizard-roamer psy-wizard-roamer--${mode}`}
          style={{ '--wiz-hue': '120deg' } as CSSProperties}
        >
          <div className="psy-wizard-smoke-trail">
            {SMOKE_PUFFS.slice(0, 5).map((idx) => (
              <span key={idx} className={`psy-smoke-puff puff-${idx}`} style={{ '--puff-i': idx } as CSSProperties} />
            ))}
          </div>
          <div ref={glitchTargetRef} className="login-idle-logo-glitch">
            <div className={`psy-wizard-art ${mode === 'bag' ? 'is-plasma-warped' : ''}`}>
              <img src="/sprites/high-priest-pipe.png" alt="" />
            </div>
          </div>
        </div>
      )}

      {/* MODE 2 ('profiles'): Smoke Cloud Teleport */}
      {mode === 'profiles' && (
        <div
          key={teleportState.cycle}
          className={`psy-wizard-teleporter is-${teleportState.side}`}
          style={
            {
              top: `${teleportState.top}%`,
              [teleportState.side]: '1.25rem',
              '--wiz-hue': `${teleportState.hue}deg`,
            } as CSSProperties
          }
        >
          <div className="psychedelic-smoke-cloud">
            {SMOKE_PUFFS.map((idx) => (
              <span key={idx} className={`psy-smoke-puff puff-${idx}`} style={{ '--puff-i': idx } as CSSProperties} />
            ))}
          </div>
          <div className="psy-smoke-rings">
            <span className="psy-smoke-ring ring-1" />
            <span className="psy-smoke-ring ring-2" />
          </div>
          <img src="/sprites/high-priest-pipe.png" alt="" className="psy-wizard-sprite" />
        </div>
      )}

      {/* MODE 4 ('notes'): Ghostly Ultraviolet Ink-Wash Levitation */}
      {mode === 'notes' && (
        <div
          key={teleportState.cycle}
          className={`psy-wizard-inkghost is-${teleportState.side}`}
          style={
            {
              top: `${teleportState.top}%`,
              [teleportState.side]: '1.1rem',
              '--wiz-hue': `${teleportState.hue}deg`,
            } as CSSProperties
          }
        >
          <div className="psy-ink-runes">
            <span>✦</span>
            <span>ᚱ</span>
            <span>✧</span>
          </div>
          <img src="/sprites/high-priest-pipe.png" alt="" className="psy-wizard-sprite psy-wizard-echo-back" />
          <img src="/sprites/high-priest-pipe.png" alt="" className="psy-wizard-sprite psy-wizard-echo-front" />
        </div>
      )}

      {/* MODE 5 ('sheet'): Dimensional Rift Portal Peek */}
      {mode === 'sheet' && (
        <div
          key={teleportState.cycle}
          className={`psy-wizard-rift is-${teleportState.side}`}
          style={
            {
              top: `${teleportState.top}%`,
              [teleportState.side]: '0.35rem',
              '--wiz-hue': `${teleportState.hue}deg`,
            } as CSSProperties
          }
        >
          <div className="psy-rift-slit" />
          <div className="psy-rift-actor">
            <div className="psychedelic-smoke-cloud">
              {SMOKE_PUFFS.slice(0, 4).map((idx) => (
                <span key={idx} className={`psy-smoke-puff puff-${idx}`} style={{ '--puff-i': idx } as CSSProperties} />
              ))}
            </div>
            <img src="/sprites/high-priest-pipe.png" alt="" className="psy-wizard-sprite" />
          </div>
        </div>
      )}

      {/* MODE 6 ('recap'): Twin Mirror Acid Phantoms */}
      {mode === 'recap' && (
        <>
          <div
            key={`L-${teleportState.cycle}`}
            className="psy-wizard-teleporter is-left"
            style={
              {
                top: `${teleportState.top}%`,
                left: '1rem',
                '--wiz-hue': `${teleportState.hue}deg`,
              } as CSSProperties
            }
          >
            <div className="psychedelic-smoke-cloud">
              {SMOKE_PUFFS.map((idx) => (
                <span key={idx} className={`psy-smoke-puff puff-${idx}`} style={{ '--puff-i': idx } as CSSProperties} />
              ))}
            </div>
            <img src="/sprites/high-priest-pipe.png" alt="" className="psy-wizard-sprite" />
          </div>
          <div
            key={`R-${teleportState.cycle}`}
            className="psy-wizard-teleporter is-right"
            style={
              {
                top: `${100 - teleportState.top}%`,
                right: '1rem',
                '--wiz-hue': `${(teleportState.hue + 180) % 360}deg`,
              } as CSSProperties
            }
          >
            <div className="psychedelic-smoke-cloud">
              {SMOKE_PUFFS.map((idx) => (
                <span key={idx} className={`psy-smoke-puff puff-${idx}`} style={{ '--puff-i': idx } as CSSProperties} />
              ))}
            </div>
            <img src="/sprites/high-priest-pipe.png" alt="" className="psy-wizard-sprite is-mirrored" />
          </div>
        </>
      )}

      {/* MODE 7 ('admin'): Omniscient DM CRT Glitch Watcher */}
      {mode === 'admin' && (
        <div
          key={teleportState.cycle}
          className={`psy-wizard-admin-watcher is-${teleportState.side}`}
          style={
            {
              top: `${teleportState.top}%`,
              [teleportState.side]: '1rem',
              '--wiz-hue': `${teleportState.hue}deg`,
            } as CSSProperties
          }
        >
          <div className="psychedelic-smoke-cloud">
            {SMOKE_PUFFS.slice(0, 5).map((idx) => (
              <span key={idx} className={`psy-smoke-puff puff-${idx}`} style={{ '--puff-i': idx } as CSSProperties} />
            ))}
          </div>
          <div ref={glitchTargetRef} className="login-idle-logo-glitch">
            <div className="psy-wizard-art is-crt-scanline">
              <img src="/sprites/high-priest-pipe.png" alt="" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
