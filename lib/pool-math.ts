export type PrizeRow = {
  id: string
  name: string
  rawPriceHKD: number
  psa10PriceHKD: number
  remaining: number
}

export type PoolInputs = {
  total: number
  remaining: number
  pricePerDraw: number
  prizes: PrizeRow[]
}

export type EvResult = {
  ready: boolean
  totalValue: number
  evPerDraw: number
  pricePerDraw: number
  diffPerDraw: number
  returnRate: number
  breakEvenChance: number
  topPrizeChance: number
  drawnPercent: number
  drawnCount: number
  remaining: number
}

export function computeEv(inputs: PoolInputs, priceKey: 'rawPriceHKD' | 'psa10PriceHKD'): EvResult {
  const total = Math.max(0, inputs.total || 0)
  const remaining = Math.max(0, inputs.remaining || 0)
  const price = Math.max(0, inputs.pricePerDraw || 0)
  const prizes = inputs.prizes.filter((p) => (p.remaining || 0) > 0 && (p[priceKey] || 0) > 0)

  const totalValue = prizes.reduce((sum, p) => sum + p[priceKey] * p.remaining, 0)
  const drawnCount = total > 0 ? Math.max(0, total - remaining) : 0
  const drawnPercent = total > 0 ? Math.min(100, (drawnCount / total) * 100) : 0

  const ready = remaining > 0 && price > 0
  if (!ready) {
    return {
      ready,
      totalValue,
      evPerDraw: 0,
      pricePerDraw: price,
      diffPerDraw: 0,
      returnRate: 0,
      breakEvenChance: 0,
      topPrizeChance: 0,
      drawnPercent,
      drawnCount,
      remaining,
    }
  }

  const evPerDraw = totalValue / remaining
  const breakEvenCount = prizes.filter((p) => p[priceKey] >= price).reduce((s, p) => s + p.remaining, 0)
  const topValue = prizes.reduce((max, p) => Math.max(max, p[priceKey]), 0)
  const topCount = prizes.filter((p) => p[priceKey] === topValue).reduce((s, p) => s + p.remaining, 0)

  return {
    ready,
    totalValue,
    evPerDraw,
    pricePerDraw: price,
    diffPerDraw: evPerDraw - price,
    returnRate: (evPerDraw / price) * 100,
    breakEvenChance: Math.min(100, (breakEvenCount / remaining) * 100),
    topPrizeChance: topValue > 0 ? Math.min(100, (topCount / remaining) * 100) : 0,
    drawnPercent,
    drawnCount,
    remaining,
  }
}

export type Verdict = {
  label: string
  tone: 'great' | 'fair' | 'pricey' | 'trap'
  description: string
}

export function getVerdict(returnRate: number): Verdict {
  if (returnRate >= 100)
    return { label: '🟢 極高性價比', tone: 'great', description: '期望值高過每抽價錢，數學上係抵抽嘅池。' }
  if (returnRate >= 80)
    return { label: '🟡 合理可玩', tone: 'fair', description: '回本率合理，當娛樂可以玩，記得設定預算。' }
  if (returnRate >= 60)
    return { label: '🟠 偏貴慎入', tone: 'pricey', description: '每抽平均蝕緊一截，除非你追特定卡，否則慎入。' }
  return { label: '🔴 伏池警告', tone: 'trap', description: '剩餘獎品價值遠低於抽價，建議直接買單卡。' }
}

export function formatPercent(value: number, ready: boolean) {
  if (!ready) return '—'
  return `${value.toFixed(1)}%`
}
