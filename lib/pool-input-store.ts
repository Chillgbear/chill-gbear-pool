'use client'

import { createPersistentStore } from './persistent-store'
import type { PoolInputs } from './pool-math'

export type PrizeDraft = {
  id: string
  name: string
  raw: string
  psa10: string
  remaining: string
  ai?: boolean
}

export type PoolDraft = {
  total: string
  left: string
  price: string
  prizes: PrizeDraft[]
  aiFields: ('total' | 'left' | 'price')[]
  source?: string
}

export function newPrizeId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
}

export function emptyPrize(): PrizeDraft {
  return { id: newPrizeId(), name: '', raw: '', psa10: '', remaining: '1' }
}

export const emptyDraft: PoolDraft = {
  total: '',
  left: '',
  price: '',
  prizes: [{ id: 'prize-initial', name: '', raw: '', psa10: '', remaining: '1' }],
  aiFields: [],
}

export const poolDraftStore = createPersistentStore<PoolDraft>('chillgbear:pool-draft:v1', emptyDraft)

function num(value: string) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : 0
}

export function draftToInputs(draft: PoolDraft): PoolInputs {
  return {
    total: num(draft.total),
    remaining: num(draft.left),
    pricePerDraw: num(draft.price),
    prizes: draft.prizes.map((p) => ({
      id: p.id,
      name: p.name,
      rawPriceHKD: num(p.raw),
      psa10PriceHKD: num(p.psa10),
      remaining: Math.floor(num(p.remaining)),
    })),
  }
}
