'use client'

import { createPersistentStore } from './persistent-store'

export type SaleLocation = 'La Case' | 'KTG18' | '線上'
export const SALE_LOCATIONS: { value: SaleLocation; label: string }[] = [
  { value: 'La Case', label: 'La Case 格仔' },
  { value: 'KTG18', label: 'KTG18 格仔' },
  { value: '線上', label: '線上 PayMe / FPS' },
]

export type Sale = {
  id: string
  numbers: number[]
  location: SaleLocation
  at: number
  hit?: boolean
}

export type PoolPrize = {
  name: string
  rawPriceHKD: number
  psa10PriceHKD: number
  count: number
}

export type PoolStatus = '熱賣中' | '即將開始' | '已完售'

export type LivePool = {
  id: string
  round: number
  title: string
  highlight: string
  pricePerPack: number
  bundles: { qty: number; price: number }[]
  total: number
  poster: string
  status: PoolStatus
  sales: Sale[]
  prizes: PoolPrize[]
}

function seedSales(numbers: number[][], locations: SaleLocation[]): Sale[] {
  const base = Date.UTC(2026, 11, 18, 4, 0, 0)
  return numbers.map((nums, i) => ({
    id: `seed-${i}-${nums.join('-')}`,
    numbers: nums,
    location: locations[i % locations.length],
    at: base + i * 7 * 60 * 1000,
  }))
}

const seedPools: LivePool[] = [
  {
    id: 'round-7',
    round: 7,
    title: 'ChillGbear 超值卡包 第7彈',
    highlight: '日版蒼空烈流盒裝、森林狙＆25周年噴火龍，保底 Raw AR！全15賞',
    pricePerPack: 580,
    bundles: [
      { qty: 1, price: 580 },
      { qty: 2, price: 1150 },
      { qty: 3, price: 1680 },
    ],
    total: 138,
    poster: '/images/poster-7.png',
    status: '熱賣中',
    sales: seedSales([[12], [47, 48], ], ['La Case', '線上']),
    prizes: [
      { name: '噴火龍 25周年 PSA 10', rawPriceHKD: 2200, psa10PriceHKD: 4800, count: 1 },
      { name: '森林狙 SAR', rawPriceHKD: 1500, psa10PriceHKD: 3600, count: 2 },
      { name: '日版蒼空烈流 原盒', rawPriceHKD: 880, psa10PriceHKD: 880, count: 4 },
      { name: '保底 Raw AR', rawPriceHKD: 120, psa10PriceHKD: 380, count: 128 },
    ],
  },
  {
    id: 'round-6',
    round: 6,
    title: 'ChillGbear 超值卡包 第6彈',
    highlight: '全日版 PSA10 鑑定！全15賞',
    pricePerPack: 580,
    bundles: [
      { qty: 1, price: 580 },
      { qty: 2, price: 1150 },
      { qty: 3, price: 1680 },
    ],
    total: 138,
    poster: '/images/poster-6.png',
    status: '熱賣中',
    sales: seedSales(
      [[3], [9, 10], [21], [33, 34, 35], [56], [61], [77, 78], [90], [104], [118, 119], [125], [131], [136]],
      ['La Case', 'KTG18', '線上'],
    ),
    prizes: [
      { name: '比卡超 ex SAR PSA 10', rawPriceHKD: 1500, psa10PriceHKD: 3280, count: 1 },
      { name: '超夢 ex SAR PSA 10', rawPriceHKD: 900, psa10PriceHKD: 1880, count: 2 },
      { name: '伊布 AR PSA 10', rawPriceHKD: 260, psa10PriceHKD: 620, count: 12 },
      { name: '保底 PSA 10 一般卡', rawPriceHKD: 60, psa10PriceHKD: 320, count: 105 },
    ],
  },
]

export const liveStore = createPersistentStore<LivePool[]>('chillgbear:live-pools:v1', seedPools)

export function soldNumbers(pool: LivePool) {
  const set = new Set<number>()
  for (const sale of pool.sales) for (const n of sale.numbers) set.add(n)
  return set
}

export function remainingCount(pool: LivePool) {
  return Math.max(0, pool.total - soldNumbers(pool).size)
}

export function soldByLocation(pool: LivePool) {
  const counts: Record<SaleLocation, number> = { 'La Case': 0, KTG18: 0, 線上: 0 }
  for (const sale of pool.sales) counts[sale.location] += sale.numbers.length
  return counts
}

function updatePool(id: string, fn: (pool: LivePool) => LivePool) {
  liveStore.set((pools) => pools.map((p) => (p.id === id ? fn(p) : p)))
}

function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function recordQuickSale(id: string, qty: number, location: SaleLocation) {
  let ok = false
  updatePool(id, (pool) => {
    const sold = soldNumbers(pool)
    const numbers: number[] = []
    for (let n = 1; n <= pool.total && numbers.length < qty; n++) if (!sold.has(n)) numbers.push(n)
    if (numbers.length < qty) return pool
    ok = true
    const sales = [...pool.sales, { id: newId(), numbers, location, at: Date.now() }]
    return { ...pool, sales, status: sold.size + qty >= pool.total ? '已完售' : pool.status }
  })
  return ok
}

export function toggleNumber(id: string, number: number, location: SaleLocation) {
  updatePool(id, (pool) => {
    const owner = pool.sales.find((s) => s.numbers.includes(number))
    if (owner) {
      const sales = pool.sales
        .map((s) => (s.id === owner.id ? { ...s, numbers: s.numbers.filter((n) => n !== number) } : s))
        .filter((s) => s.numbers.length > 0)
      return { ...pool, sales, status: pool.status === '已完售' ? '熱賣中' : pool.status }
    }
    const sales = [...pool.sales, { id: newId(), numbers: [number], location, at: Date.now() }]
    return { ...pool, sales }
  })
}

export function markHit(id: string) {
  let ok = false
  updatePool(id, (pool) => {
    const last = pool.sales[pool.sales.length - 1]
    if (!last) return pool
    ok = true
    const sales = pool.sales.map((s) => (s.id === last.id ? { ...s, hit: !s.hit } : s))
    return { ...pool, sales }
  })
  return ok
}

export function undoLastSale(id: string) {
  let ok = false
  updatePool(id, (pool) => {
    if (pool.sales.length === 0) return pool
    ok = true
    return { ...pool, sales: pool.sales.slice(0, -1), status: pool.status === '已完售' ? '熱賣中' : pool.status }
  })
  return ok
}

export function resetPool(id: string) {
  updatePool(id, (pool) => ({ ...pool, sales: [], status: '熱賣中' }))
}

export function updatePoolDetails(id: string, patch: Partial<Omit<LivePool, 'id' | 'sales'>>) {
  updatePool(id, (pool) => ({ ...pool, ...patch }))
}

export function addPool() {
  const pools = liveStore.get()
  const round = Math.max(0, ...pools.map((p) => p.round)) + 1
  const pool: LivePool = {
    id: `round-${round}-${newId().slice(0, 6)}`,
    round,
    title: `ChillGbear 超值卡包 第${round}彈`,
    highlight: '新一輪抽池，請編輯輪次資料',
    pricePerPack: 580,
    bundles: [
      { qty: 1, price: 580 },
      { qty: 2, price: 1150 },
      { qty: 3, price: 1680 },
    ],
    total: 138,
    poster: '/images/poster-7.png',
    status: '即將開始',
    sales: [],
    prizes: [],
  }
  liveStore.set((prev) => [pool, ...prev])
  return pool
}

export function deletePool(id: string) {
  liveStore.set((prev) => prev.filter((p) => p.id !== id))
}

export function replaceAllPools(pools: LivePool[]) {
  liveStore.set(pools)
}

export function formatSalesLog(pool: LivePool, location?: SaleLocation) {
  const sales = location ? pool.sales.filter((s) => s.location === location) : pool.sales
  const header = `${pool.title}${location ? ` · ${location} 銷售紀錄` : ' · 全部銷售紀錄'}`
  const lines = sales.map((s) => {
    const time = new Date(s.at).toLocaleString('zh-HK', { hour12: false })
    const nums = s.numbers.map((n) => String(n).padStart(2, '0')).join(', ')
    return `${time} | ${s.location} | ${s.numbers.length} 包 | #${nums}${s.hit ? ' | HIT 大獎' : ''}`
  })
  const total = sales.reduce((sum, s) => sum + s.numbers.length, 0)
  return [header, ...lines, `合共 ${total} 包 · 剩餘 ${remainingCount(pool)} / ${pool.total}`].join('\n')
}
