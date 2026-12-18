'use client'

import { useSyncExternalStore } from 'react'

const KEY = 'chillgbear:admin-unlocked'
const listeners = new Set<() => void>()

function get() {
  if (typeof window === 'undefined') return false
  return window.sessionStorage.getItem(KEY) === '1'
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setAdminUnlocked(unlocked: boolean) {
  if (unlocked) window.sessionStorage.setItem(KEY, '1')
  else window.sessionStorage.removeItem(KEY)
  for (const l of listeners) l()
}

export function useIsAdmin() {
  return useSyncExternalStore(subscribe, get, () => false)
}
