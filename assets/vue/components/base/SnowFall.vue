<template>
  <canvas
      ref="canvasRef"
      class="snowfall fixed inset-0 pointer-events-none z-[60]"
      aria-hidden="true"
  />
</template>

<script setup>
/*
 * Falling snow over the whole window, and a small drift that builds up along the bottom edge.
 * Flakes are six-armed crystals (near) or plain dots (far). A flake that reaches the drift
 * raises the drift there; the drift then smooths out sideways and slowly melts, so it grows
 * into a low wavy bank and stops at a maximum height. The canvas never takes mouse clicks.
 * Animation pauses while the tab is hidden.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useDarkMode } from '../../composables/useDarkMode'

const { isDark } = useDarkMode()
const canvasRef = ref(null)

const COLUMN = 4 // drift resolution in px
const TAU = Math.PI * 2

let ctx = null
let frame = 0
let lastTime = 0
let width = 0
let height = 0
let maxDrift = 0
let flakes = []
let drift = new Float32Array(0)
let resizeTimer = 0
const ratio = Math.min(2, window.devicePixelRatio || 1)

const newFlake = (anywhere) => {
  const crystal = Math.random() < 0.65
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -12,
    r: crystal ? 1.6 + Math.random() * 2 : 0.8 + Math.random() * 1.2,
    crystal,
    speed: crystal ? 0.5 + Math.random() * 0.7 : 0.3 + Math.random() * 0.4,
    phase: Math.random() * TAU,
    sway: 0.2 + Math.random() * 0.7,
    alpha: 0.5 + Math.random() * 0.5,
    angle: Math.random() * TAU,
    spin: (Math.random() - 0.5) * 0.03,
  }
}

const resize = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  width = window.innerWidth
  height = window.innerHeight
  maxDrift = width < 768 ? 14 : 22
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

  const count = Math.round(Math.min(130, Math.max(35, width / 12)))
  while (flakes.length < count) flakes.push(newFlake(true))
  flakes.length = count

  const columns = Math.ceil(width / COLUMN) + 1
  if (columns !== drift.length) {
    const previous = drift
    drift = new Float32Array(columns)
    for (let i = 0; i < columns && i < previous.length; i++) drift[i] = previous[i]
  }
}

// y of the drift's top edge at x (with a gentle wave so it is not a flat band)
const groundAt = (x) => {
  const h = drift[Math.max(0, Math.min(drift.length - 1, Math.round(x / COLUMN)))] || 0
  if (h < 0.3) return height
  return height - h - Math.sin(x / 43) * Math.min(h * 0.12, 1.5) - Math.sin(x / 101 + 1.1) * Math.min(h * 0.1, 1.3)
}

const landFlake = (flake) => {
  const center = Math.round(flake.x / COLUMN)
  const amount = flake.crystal ? 2 + flake.r * 0.8 : 1
  for (let k = -3; k <= 3; k++) {
    const j = center + k
    if (j < 0 || j >= drift.length) continue
    drift[j] = Math.min(maxDrift, drift[j] + amount * (1 - Math.abs(k) / 4))
  }
}

const settleDrift = (dt) => {
  for (let i = 1; i < drift.length - 1; i++) {
    drift[i] += ((drift[i - 1] + drift[i + 1]) / 2 - drift[i]) * 0.04 * dt
  }
  for (let i = 0; i < drift.length; i++) {
    if (drift[i] > 0) drift[i] = Math.max(0, drift[i] - 0.0005 * dt)
  }
}

const drawFlake = (flake) => {
  ctx.globalAlpha = flake.alpha
  if (!flake.crystal) {
    ctx.beginPath()
    ctx.arc(flake.x, flake.y, flake.r, 0, TAU)
    ctx.fill()
    return
  }
  const arm = flake.r * 1.9
  const branch = arm * 0.35
  ctx.lineWidth = Math.max(1, flake.r * 0.4)
  ctx.beginPath()
  for (let k = 0; k < 6; k++) {
    const a = flake.angle + (k * TAU) / 6
    const cos = Math.cos(a)
    const sin = Math.sin(a)
    ctx.moveTo(flake.x, flake.y)
    ctx.lineTo(flake.x + cos * arm, flake.y + sin * arm)
    const mx = flake.x + cos * arm * 0.55
    const my = flake.y + sin * arm * 0.55
    ctx.moveTo(mx + Math.cos(a - 0.8) * branch, my + Math.sin(a - 0.8) * branch)
    ctx.lineTo(mx, my)
    ctx.lineTo(mx + Math.cos(a + 0.8) * branch, my + Math.sin(a + 0.8) * branch)
  }
  ctx.stroke()
}

const drawDrift = (dark, now) => {
  if (!drift.some((h) => h > 0.3)) return

  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.moveTo(0, height)
  for (let i = 0; i < drift.length; i++) ctx.lineTo(i * COLUMN, groundAt(i * COLUMN))
  ctx.lineTo(width, height)
  ctx.closePath()
  const gradient = ctx.createLinearGradient(0, height - maxDrift, 0, height)
  gradient.addColorStop(0, dark ? '#f4f8ff' : '#f8fbff')
  gradient.addColorStop(1, dark ? '#c7d6ec' : '#d0e0f4')
  ctx.fillStyle = gradient
  ctx.shadowColor = dark ? 'rgba(170, 205, 255, .45)' : 'rgba(80, 130, 200, .35)'
  ctx.shadowBlur = 6
  ctx.fill()
  ctx.shadowBlur = 0

  // a crisp rim along the top of the drift
  ctx.beginPath()
  let drawing = false
  for (let i = 0; i < drift.length; i++) {
    if (drift[i] <= 0.3) {
      drawing = false
      continue
    }
    const y = groundAt(i * COLUMN) + 0.8
    if (drawing) ctx.lineTo(i * COLUMN, y)
    else ctx.moveTo(i * COLUMN, y)
    drawing = true
  }
  ctx.strokeStyle = dark ? 'rgba(255, 255, 255, .9)' : 'rgba(130, 170, 225, .95)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // a few twinkling glints
  ctx.fillStyle = dark ? '#ffffff' : '#9fc0ea'
  for (let i = 3; i < drift.length; i += 11) {
    if (drift[i] < 4) continue
    const twinkle = Math.sin(now / 600 + i * 1.7)
    if (twinkle < 0.6) continue
    ctx.globalAlpha = (twinkle - 0.6) * 2.2
    ctx.beginPath()
    ctx.arc(i * COLUMN, groundAt(i * COLUMN) + 3 + (i % 5), 0.9, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

const draw = (now) => {
  const dt = lastTime ? Math.max(0.1, Math.min((now - lastTime) / 16.67, 3)) : 1
  lastTime = now
  const dark = isDark.value
  // white flakes vanish on the light background: use a soft winter blue there
  const colour = dark ? '#ffffff' : '#9dbde8'

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = colour
  ctx.strokeStyle = colour
  ctx.lineCap = 'round'

  for (let i = 0; i < flakes.length; i++) {
    const flake = flakes[i]
    flake.y += flake.speed * dt
    flake.phase += (0.012 + flake.sway * 0.01) * dt
    flake.x += Math.sin(flake.phase) * flake.sway * 0.5 * dt
    flake.angle += flake.spin * dt

    if (flake.x < -14 || flake.x > width + 14) {
      flakes[i] = newFlake(false)
      continue
    }
    if (flake.y >= groundAt(flake.x) - (flake.crystal ? flake.r : 0)) {
      landFlake(flake)
      flakes[i] = newFlake(false)
      continue
    }
    drawFlake(flake)
  }

  settleDrift(dt)
  drawDrift(dark, now)
  ctx.globalAlpha = 1
  frame = window.requestAnimationFrame(draw)
}

const onVisibilityChange = () => {
  window.cancelAnimationFrame(frame)
  lastTime = 0
  if (!document.hidden) frame = window.requestAnimationFrame(draw)
}

const onResize = () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(resize, 150)
}

onMounted(() => {
  const canvas = canvasRef.value
  ctx = canvas?.getContext?.('2d')
  if (!ctx || !window.requestAnimationFrame) return

  resize()
  frame = window.requestAnimationFrame(draw)
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(frame)
  clearTimeout(resizeTimer)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  flakes = []
  drift = new Float32Array(0)
  ctx = null
})
</script>
