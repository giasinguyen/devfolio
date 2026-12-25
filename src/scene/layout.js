// Where the desk sits in the hero. The page uses it to place the still image, the scene to place the camera,
// so one can replace the other without a jump.
export const FOV = 26
const HALF = Math.tan((FOV / 2) * (Math.PI / 180))
export const STILL = { width: 1600, height: 1000 }

// Same rule as `.wrap` in index.css.
const container = (w) => Math.min(w, Math.max(1312, Math.min(w * 0.72, 1760)))

function camera(w, h, units, room, x, y, nearest) {
  const distance = Math.max(nearest, units / (room / w) / (2 * HALF * (w / h)))
  return { distance, x, y, view: 2 * distance * HALF }
}

export function deskLayout(w, h, beside) {
  if (!beside) return camera(w, h, 7.4, w, 0, 0, 12.4)
  const wrap = container(w)
  const left = (w - wrap) / 2 + 40
  const from = left + Math.min(670, (wrap - 80) * 0.54)
  const to = w - (w - wrap) / 2 - 24 + (w - wrap) * 0.12
  return camera(w, h, 6.1, to - from, (from + to) / 2 - w / 2, h * -0.045, 13)
}

const stillView = deskLayout(STILL.width, STILL.height, false).view

// CSS box for the still image, so its desk is as large as the one the camera shows.
export function stillBox(w, h, beside) {
  const { x, y, view } = deskLayout(w, h, beside)
  const height = (h * stillView) / view
  return { height, width: (height * STILL.width) / STILL.height, x, y }
}

// At the end of the hero the screen stands in the middle of the stage, large and level.
export function screenBox(w, h) {
  const height = Math.min(h * 0.7, (w * 0.8) / 1.6)
  return { height, width: height * 1.6, y: h * -0.055 }
}
export const distanceFor = (screenHeight, box, h) => screenHeight / 2 / HALF / (box.height / h)
