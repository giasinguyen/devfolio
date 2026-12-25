import { CanvasTexture, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// A keycap: a rounded box whose top is narrower than its base.
export function capGeometry(width, height, depth, radius, taper = 0.84) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 5, radius)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + height / 2) / height
    const k = 1 - (1 - taper) * t
    p.setX(i, p.getX(i) * k)
    p.setZ(i, p.getZ(i) * k)
  }
  return geometry
}

const LAYOUT = [
  [['esc'], '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['delete', 2]],
  [['tab', 1.5], ...'QWERTYUIOP[]', ['\\', 1.5]],
  [['caps', 1.75], ...'ASDFGHJKL;\'', ['return', 2.25]],
  [['shift', 2.25], ...'ZXCVBNM,./', ['shift', 2.75]],
  [['ctrl', 1.25], ['alt', 1.25], ['cmd', 1.25], ['', 6.25], ['cmd', 1.25], ['alt', 1.25], ['fn', 1.25], ['ctrl', 1.25]],
]
export const UNIT = 0.178

export const keyboard = LAYOUT.flatMap((row, r) => {
  let x = -7.5
  return row.map((entry) => {
    const [label, w = 1] = Array.isArray(entry) ? entry : [entry]
    const key = { label, x: (x + w / 2) * UNIT, z: (r - 2) * UNIT, w: w * UNIT - 0.022, accent: label === 'return' || label === 'esc' }
    x += w
    return key
  })
})

// All legends share one texture, eight columns wide. Each key shows its own cell.
export const COLUMNS = 8
export const LINES = Math.ceil(keyboard.length / COLUMNS)
export function legendTexture() {
  const cell = 128
  const canvas = Object.assign(document.createElement('canvas'), { width: COLUMNS * cell, height: LINES * cell })
  const c = canvas.getContext('2d')
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  keyboard.forEach((key, i) => {
    c.fillStyle = key.accent ? '#ffffff' : '#6b5c52'
    c.font = `600 ${key.label.length > 1 ? 34 : 62}px "Geist Variable", sans-serif`
    c.fillText(key.label, (i % COLUMNS + 0.5) * cell, (Math.floor(i / COLUMNS) + 0.5) * cell)
  })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
