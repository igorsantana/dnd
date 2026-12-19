import { useEffect, useRef } from 'react'

interface PixelStar {
  x: number
  y: number
  size: number
  color: string
  baseAlpha: number
  speed: number
  phase: number
  twinkleStep: number
}

interface ShootingComet {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  length: number
  color: string
  cooldown: number
}

const STAR_PALETTE = [
  '#ffffff',
  '#cbd5e1',
  '#94a3b8',
  '#ffe066',
  '#55f7ff',
  '#c46bff',
  '#7dff65',
  '#ff77b7',
]

export function StarryNightBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const createStars = (w: number, h: number): PixelStar[] => {
      const count = Math.min(180, Math.max(85, Math.floor((w * h) / 11000)))
      return Array.from({ length: count }, (_, idx) => {
        const isBright = idx % 6 === 0
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          size: isBright ? 3 : idx % 2 === 0 ? 2 : 1,
          color: STAR_PALETTE[idx % STAR_PALETTE.length]!,
          baseAlpha: isBright ? 0.85 : 0.35 + Math.random() * 0.45,
          speed: 0.04 + (idx % 5) * 0.03,
          phase: Math.random() * Math.PI * 2,
          twinkleStep: 0.8 + (idx % 4) * 0.55,
        }
      })
    }

    let stars = createStars(width, height)

    const comet: ShootingComet = {
      active: false,
      x: 0,
      y: 0,
      vx: -7.5,
      vy: 3.8,
      length: 14,
      color: '#55f7ff',
      cooldown: 160,
    }

    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
      stars = createStars(width, height)
    }

    window.addEventListener('resize', onResize)

    let raf = 0
    let tick = 0

    const render = () => {
      tick += 1
      ctx.fillStyle = '#020308'
      ctx.fillRect(0, 0, width, height)

      // Subtle cosmic nebula wash
      const grad = ctx.createRadialGradient(
        width * 0.72,
        height * 0.2,
        10,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.8,
      )
      grad.addColorStop(0, 'rgba(67, 26, 110, 0.14)')
      grad.addColorStop(0.45, 'rgba(17, 36, 74, 0.10)')
      grad.addColorStop(1, 'rgba(2, 3, 8, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)

      // Stepped 8-bit twinkling stars
      for (const s of stars) {
        s.y -= s.speed
        if (s.y < -4) {
          s.y = height + 4
          s.x = Math.random() * width
        }

        // Quantize alpha into 4 retro steps
        const wave = Math.sin(tick * 0.03 * s.twinkleStep + s.phase)
        const stepped = Math.round(((wave + 1) * 0.5) * 3) / 3
        const alpha = Math.max(0.12, Math.min(1, s.baseAlpha * (0.45 + stepped * 0.65)))

        ctx.globalAlpha = alpha
        ctx.fillStyle = s.color
        const px = Math.round(s.x)
        const py = Math.round(s.y)

        if (s.size === 3 && stepped > 0.7) {
          // 8-bit cross sparkle for bright constellation stars
          ctx.fillRect(px, py, 2, 2)
          ctx.fillRect(px - 2, py, 1, 1)
          ctx.fillRect(px + 3, py, 1, 1)
          ctx.fillRect(px, py - 2, 1, 1)
          ctx.fillRect(px, py + 3, 1, 1)
        } else {
          ctx.fillRect(px, py, s.size, s.size)
        }
      }

      // Periodic 8-bit shooting comet
      if (!comet.active) {
        comet.cooldown -= 1
        if (comet.cooldown <= 0) {
          comet.active = true
          comet.x = width * (0.35 + Math.random() * 0.6)
          comet.y = height * (0.04 + Math.random() * 0.28)
          comet.vx = -(6 + Math.random() * 4)
          comet.vy = 2.8 + Math.random() * 2.4
          comet.color = Math.random() > 0.5 ? '#ffe066' : '#55f7ff'
        }
      } else {
        comet.x += comet.vx
        comet.y += comet.vy
        for (let i = 0; i < comet.length; i++) {
          const tx = Math.round((comet.x - comet.vx * i * 0.45) / 2) * 2
          const ty = Math.round((comet.y - comet.vy * i * 0.45) / 2) * 2
          ctx.globalAlpha = Math.max(0, (1 - i / comet.length) * 0.9)
          ctx.fillStyle = i < 2 ? '#ffffff' : comet.color
          const sz = i === 0 ? 3 : i < 5 ? 2 : 1
          ctx.fillRect(tx, ty, sz, sz)
        }
        if (comet.x < -80 || comet.y > height + 80) {
          comet.active = false
          comet.cooldown = 280 + Math.floor(Math.random() * 260)
        }
      }

      ctx.globalAlpha = 1
      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="starry-night-canvas"
      aria-hidden="true"
    />
  )
}
