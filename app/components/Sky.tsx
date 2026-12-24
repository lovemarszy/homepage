'use client'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from 'next-themes'

// Background sky: a calm Milky Way at night and a quiet star chart by day.
// Everything is drawn once per theme or size change; only a few bright stars
// twinkle, and they use CSS so the canvas is never redrawn every frame.

type Star = [ra: number, dec: number, magnitude: number]
type Constellation = {
  at: [number, number]
  scale: number
  stars: Record<string, Star>
  lines: [string, string][]
}
type Point = { x: number; y: number; mg: number }
type Twinkle = { x: number; y: number; color: string; delay: number; duration: number }

// Real positions: right ascension (hours), declination (degrees), magnitude.
const GEMINI: Constellation = {
  at: [0.8, 0.22],
  scale: 1,
  stars: {
    a: [7.577, 31.89, 1.6],
    b: [7.755, 28.03, 1.1],
    g: [6.629, 16.4, 1.9],
    m: [6.383, 22.51, 2.9],
    e: [6.732, 25.13, 3.0],
    h: [6.248, 22.51, 3.3],
    d: [7.335, 21.98, 3.5],
    k: [7.741, 24.4, 3.6],
    l: [7.301, 16.54, 3.6],
    t: [7.186, 30.25, 4.4],
    i: [7.429, 27.8, 3.8],
    u: [7.599, 26.9, 4.1],
    z: [7.068, 20.57, 3.8],
    n: [6.483, 20.21, 4.1],
    th: [6.88, 33.96, 3.6],
  },
  lines: [
    ['a', 't'],
    ['t', 'th'],
    ['t', 'i'],
    ['i', 'u'],
    ['u', 'b'],
    ['b', 'k'],
    ['u', 'd'],
    ['d', 'l'],
    ['d', 'z'],
    ['z', 'g'],
    ['t', 'e'],
    ['e', 'n'],
    ['e', 'm'],
    ['m', 'h'],
  ],
}

const CRUX: Constellation = {
  at: [0.16, 0.74],
  scale: 2.1,
  stars: {
    a: [12.443, -63.1, 0.8],
    b: [12.795, -59.69, 1.25],
    g: [12.519, -57.11, 1.6],
    d: [12.252, -58.75, 2.8],
    e: [12.356, -60.4, 3.6],
  },
  lines: [
    ['g', 'a'],
    ['b', 'd'],
  ],
}

function random(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function place(c: Constellation, w: number, h: number) {
  const list = Object.values(c.stars)
  const ra0 = list.reduce((s, x) => s + x[0], 0) / list.length
  const dec0 = list.reduce((s, x) => s + x[1], 0) / list.length
  const cos = Math.cos((dec0 * Math.PI) / 180)
  const unit = Math.max(Math.min(w, h) * 0.011, 4.6) * c.scale
  // On tall phone screens, move the shapes further from the text.
  const ay = h > w * 1.2 ? c.at[1] + (c.at[1] < 0.5 ? -0.07 : 0.04) : c.at[1]
  const out: Record<string, Point> = {}
  for (const [id, [ra, dec, mg]] of Object.entries(c.stars)) {
    out[id] = { x: w * c.at[0] - (ra - ra0) * 15 * cos * unit, y: h * ay - (dec - dec0) * unit, mg }
  }
  return out
}

function draw(canvas: HTMLCanvasElement, night: boolean): Twinkle[] {
  const ctx = canvas.getContext('2d')
  if (!ctx) return []
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = window.innerWidth
  const h = window.innerHeight
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const rand = random(20231123)
  const area = w * h

  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const glow = (x: number, y: number, r: number, a: number, rgb: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(${rgb},${a})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // Keep the area behind the avatar, name and links mostly clear.
  const nearContent = (x: number, y: number, p: number) => {
    const dx = (x - w / 2) / Math.min(300, w * 0.42)
    const dy = (y - h * 0.47) / 250
    return dx * dx + dy * dy < 1 && rand() < p
  }

  if (!night) {
    drawChart(ctx, canvas, w, h, rand, nearContent)
    return []
  }

  const tint = () => {
    const k = rand()
    return k < 0.12 ? '205,222,255' : k < 0.2 ? '255,232,200' : '255,255,255'
  }
  const star = (x: number, y: number, r: number, a: number, rgb: string) =>
    dot(x, y, r, `rgba(${rgb},${a})`)

  // Milky Way: a soft diagonal band of haze, dust and tiny stars.
  const angle = -Math.atan2(h, w) * 0.75
  const cx = w * 0.5
  const cy = h * 0.55
  const ux = Math.cos(angle)
  const uy = Math.sin(angle)
  const length = Math.hypot(w, h)
  const m = Math.min(w, h)
  for (let i = 0; i < Math.max(90, area / 4000); i++) {
    const t = (rand() - 0.5) * length
    const o = (rand() + rand() + rand() - 1.5) * m * 0.11
    glow(
      cx + ux * t - uy * o,
      cy + uy * t + ux * o,
      80 + rand() * 150,
      0.004 + rand() * 0.005,
      rand() < 0.7 ? '150,160,190' : '175,170,190',
    )
  }
  for (let i = 0; i < area / 260; i++) {
    const t = (rand() - 0.5) * length
    const o = (rand() + rand() + rand() + rand() - 2) * m * 0.075
    const x = cx + ux * t - uy * o
    const y = cy + uy * t + ux * o
    if (!nearContent(x, y, 0.7)) star(x, y, rand() * 0.45 + 0.2, rand() * 0.32 + 0.1, tint())
  }
  for (let i = 0; i < 40; i++) {
    const t = (rand() - 0.5) * length
    const o = (rand() - 0.5) * m * 0.1
    glow(cx + ux * t - uy * o, cy + uy * t + ux * o, 30 + rand() * 50, 0.07, '4,6,11')
  }

  // Scattered field stars.
  for (let i = 0; i < area / 1400; i++) {
    const x = rand() * w
    const y = rand() * h
    if (!nearContent(x, y, 0.6)) star(x, y, rand() * 0.55 + 0.25, rand() * 0.35 + 0.12, tint())
  }
  for (let i = 0; i < area / 14000; i++) {
    const x = rand() * w
    const y = rand() * h
    if (!nearContent(x, y, 0.95)) star(x, y, rand() * 0.4 + 0.55, rand() * 0.3 + 0.35, tint())
  }

  // A few bright stars; they twinkle slowly through CSS.
  const twinkles: Twinkle[] = []
  for (let i = 0; i < Math.max(4, area / 130000); i++) {
    const x = rand() * w
    const y = rand() * h
    const color = tint()
    const phase = rand()
    const speed = 0.25 + rand() * 0.35
    if (nearContent(x, y, 1.01)) continue
    glow(x, y, 5, 0.22, color)
    star(x, y, 1.05, 0.8, color)
    const duration = (Math.PI * 2) / speed
    twinkles.push({ x, y, color, duration, delay: -phase * duration })
  }

  // Gemini and Crux at their real brightness, without lines.
  for (const c of [GEMINI, CRUX]) {
    for (const s of Object.values(place(c, w, h))) {
      const r = Math.max(0.7, 1.9 - 0.3 * s.mg)
      const a = Math.min(1, 1.15 - 0.15 * s.mg)
      glow(s.x, s.y, r * 4.5, a * 0.28, '225,232,255')
      star(s.x, s.y, r, a, '235,240,255')
    }
  }
  return twinkles
}

function drawChart(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  rand: () => number,
  nearContent: (x: number, y: number, p: number) => boolean,
) {
  const ink = (a: number) => `rgba(44,50,64,${a})`

  // 1) Grid lines on a separate canvas, faded out around the text and edges.
  const grid = document.createElement('canvas')
  grid.width = canvas.width
  grid.height = canvas.height
  const q = grid.getContext('2d')
  if (q) {
    const dpr = canvas.width / w
    q.setTransform(dpr, 0, 0, dpr, 0, 0)
    const fx = w * 0.5
    const fy = h * 3.2
    const r0 = h * 2.7
    q.lineWidth = 0.6
    for (let k = -5; k <= 5; k++) {
      if (!k) continue
      q.strokeStyle = ink(0.07)
      q.beginPath()
      q.arc(fx, fy, r0 + k * h * 0.15, Math.PI * 1.08, Math.PI * 1.92)
      q.stroke()
    }
    for (let k = -9; k <= 9; k++) {
      const t = -Math.PI / 2 + k * 0.04
      q.strokeStyle = ink(0.05)
      q.beginPath()
      q.moveTo(fx + Math.cos(t) * (r0 - h * 0.9), fy + Math.sin(t) * (r0 - h * 0.9))
      q.lineTo(fx + Math.cos(t) * (r0 + h * 1.1), fy + Math.sin(t) * (r0 + h * 1.1))
      q.stroke()
    }
    // Celestial equator as a fine dotted line.
    q.strokeStyle = ink(0.2)
    q.lineWidth = 0.9
    q.setLineDash([1, 6])
    q.lineCap = 'round'
    q.beginPath()
    q.arc(fx, fy, r0, Math.PI * 1.08, Math.PI * 1.92)
    q.stroke()
    q.setLineDash([])
    // Ecliptic: its northernmost point sits just below Gemini's feet.
    const g = place(GEMINI, w, h)
    const xp = (g.h.x + g.m.x) / 2
    const yp = Math.max(g.h.y, g.m.y) + 14
    const amp = Math.min(h * 0.42, w * 0.42)
    const span = Math.max(w * 1.7, h * 1.5)
    q.strokeStyle = ink(0.11)
    q.lineWidth = 0.6
    q.beginPath()
    for (let x = -20; x <= w + 20; x += 6) {
      const y = yp + amp * (1 - Math.cos((Math.PI * (x - xp)) / span))
      if (x <= -20) q.moveTo(x, y)
      else q.lineTo(x, y)
    }
    q.stroke()
    q.globalCompositeOperation = 'destination-in'
    const mask = q.createRadialGradient(
      w / 2,
      h * 0.47,
      Math.min(w, h) * 0.12,
      w / 2,
      h * 0.47,
      Math.hypot(w, h) * 0.62,
    )
    mask.addColorStop(0, 'rgba(0,0,0,.15)')
    mask.addColorStop(0.35, 'rgba(0,0,0,1)')
    mask.addColorStop(0.8, 'rgba(0,0,0,.85)')
    mask.addColorStop(1, 'rgba(0,0,0,.2)')
    q.fillStyle = mask
    q.fillRect(0, 0, w, h)
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(grid, 0, 0)
    ctx.restore()
  }

  // 2) Sparse background stars.
  for (let i = 0; i < (w * h) / 30000; i++) {
    const x = rand() * w
    const y = rand() * h
    if (nearContent(x, y, 0.95)) continue
    ctx.fillStyle = ink(0.08 + rand() * 0.1)
    ctx.beginPath()
    ctx.arc(x, y, 0.45 + rand() * 0.5, 0, Math.PI * 2)
    ctx.fill()
  }

  // 3) Constellations, drawn like an atlas: lines stop short of each star,
  //    and the brightest stars get a thin ring.
  for (const c of [GEMINI, CRUX]) {
    const s = place(c, w, h)
    const radius = (p: Point) => Math.max(1, 2.7 - 0.42 * p.mg)
    ctx.strokeStyle = ink(0.3)
    ctx.lineWidth = 0.7
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (const [from, to] of c.lines) {
      const a = s[from]
      const b = s[to]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const len = Math.hypot(dx, dy)
      const ga = radius(a) + 3.5
      const gb = radius(b) + 3.5
      if (len <= ga + gb) continue
      ctx.moveTo(a.x + (dx / len) * ga, a.y + (dy / len) * ga)
      ctx.lineTo(b.x - (dx / len) * gb, b.y - (dy / len) * gb)
    }
    ctx.stroke()
    for (const p of Object.values(s)) {
      const r = radius(p)
      ctx.fillStyle = ink(0.62)
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.fill()
      if (p.mg < 2.2) {
        ctx.strokeStyle = ink(0.22)
        ctx.lineWidth = 0.6
        ctx.beginPath()
        ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2)
        ctx.stroke()
      }
    }
  }
}

export default function Sky() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()
  const [twinkles, setTwinkles] = useState<Twinkle[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !resolvedTheme) return
    const night = resolvedTheme === 'dark'
    let width = window.innerWidth
    let height = window.innerHeight
    // Touch browsers change the height a little when the address bar hides; skip those.
    const tolerance = window.matchMedia('(pointer: coarse)').matches ? 160 : 0
    const render = () => {
      setTwinkles(draw(canvas, night))
      setReady(true)
    }
    render()
    let timer: ReturnType<typeof setTimeout> | undefined
    const onResize = () => {
      if (window.innerWidth === width && Math.abs(window.innerHeight - height) <= tolerance) return
      width = window.innerWidth
      height = window.innerHeight
      clearTimeout(timer)
      timer = setTimeout(render, 150)
    }
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [resolvedTheme])

  return (
    <div aria-hidden="true" className="sky">
      <div className="sky-layer" />
      <canvas ref={canvasRef} className={ready ? 'sky-canvas is-ready' : 'sky-canvas'} />
      {twinkles.map((t, i) => (
        <span
          key={i}
          className="sky-twinkle"
          style={{
            left: t.x,
            top: t.y,
            background: `radial-gradient(circle, rgba(${t.color},.4), rgba(${t.color},0) 50%)`,
            animationDuration: `${t.duration}s`,
            animationDelay: `${t.delay}s`,
          }}
        />
      ))}
      <div className="sky-grain" />
    </div>
  )
}
