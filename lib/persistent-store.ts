'use client'

import { useSyncExternalStore } from 'react'

type Listener = () => void

export function createPersistentStore<T>(key: string, initial: T) {
  let state: T = initial
  let raw: string | null = null
  let loaded = false
  const listeners = new Set<Listener>()

  function readFromStorage() {
    if (typeof window === 'undefined') return false
    try {
      const next = window.localStorage.getItem(key)
      if (next === raw) return false
      raw = next
      state = next ? (JSON.parse(next) as T) : initial
      return true
    } catch {
      return false
    }
  }

  function ensureLoaded() {
    if (loaded || typeof window === 'undefined') return
    loaded = true
    readFromStorage()
  }

  function emit() {
    for (const listener of listeners) listener()
  }

  function set(updater: T | ((prev: T) => T)) {
    ensureLoaded()
    state = typeof updater === 'function' ? (updater as (prev: T) => T)(state) : updater
    try {
      raw = JSON.stringify(state)
      window.localStorage.setItem(key, raw)
    } catch {
      // Storage full or unavailable: keep the in-memory state so the UI still works.
    }
    emit()
  }

  function get() {
    ensureLoaded()
    return state
  }

  function resync() {
    if (readFromStorage()) emit()
  }

  function subscribe(listener: Listener) {
    listeners.add(listener)
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) resync()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  function useStore() {
    return useSyncExternalStore(subscribe, get, () => initial)
  }

  return { get, set, resync, subscribe, useStore }
}
