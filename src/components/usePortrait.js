import { useSyncExternalStore } from 'react'
import { portraits } from '../data/profile'

// Shared by the Profile photo and the small frame on the desk, so both always match.
const KEY = 'portrait'
const listeners = new Set()
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }
let current = portraits.chibi && read() === 'chibi' ? 'chibi' : 'photo'

export function choosePortrait(name) {
  current = name
  try { localStorage.setItem(KEY, name) } catch { /* private mode: the choice lasts for this visit */ }
  listeners.forEach((fn) => fn())
}

export function usePortraitName() {
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, () => current)
}

export const usePortrait = () => portraits[usePortraitName()]
