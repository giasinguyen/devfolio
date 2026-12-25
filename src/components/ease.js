// One curve for arrivals and one spring for things that travel or get pressed.
export const arrive = [0.16, 1, 0.3, 1]
export const travel = { type: 'spring', stiffness: 170, damping: 24 }
export const snap = { type: 'spring', stiffness: 420, damping: 30 }
export const once = { once: true, margin: '0px 0px -12% 0px' }
