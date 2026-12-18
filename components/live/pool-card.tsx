'use client'

import { useRouter } from 'next/navigation'
import { Calculator } from 'lucide-react'
import { remainingCount, soldByLocation, type LivePool } from '@/lib/live-store'
import { poolDraftStore, newPrizeId } from '@/lib/pool-input-store'
import { formatHKD } from '@/lib/shop-data'
import { cn } from '@/lib/utils'
import { PosterPanel } from './poster-panel'
import { SalesFeed } from './sales-feed'
import { NumberGrid } from './number-grid'
import { AdminConsole } from './admin-console'

const statusStyles = {
  熱賣中: 'bg-success/10 text-success',
  即將開始: 'bg-ice text-steel',
  已完售: 'bg-muted text-muted-foreground',
} as const

function loadIntoCalculator(pool: LivePool) {
  const remaining = remainingCount(pool)
  const hits = pool.sales.filter((s) => s.hit).length
  const sorted = [...pool.prizes].sort((a, b) => b.rawPriceHKD - a.rawPriceHKD)
  const counts = sorted.map((p, i) => (i === 0 ? Math.max(0, p.count - hits) : p.count))
  const guaranteedIdx = sorted.length - 1
  if (guaranteedIdx >= 0) {
    const others = counts.slice(0, guaranteedIdx).reduce((s, c) => s + c, 0)
    counts[guaranteedIdx] = Math.max(0, Math.min(counts[guaranteedIdx], remaining - others))
  }
  poolDraftStore.set({
    total: String(pool.total),
    left: String(remaining),
    price: String(pool.pricePerPack),
    prizes: sorted.map((p, i) => ({
      id: newPrizeId(),
      name: p.name,
      raw: String(p.rawPriceHKD),
      psa10: String(p.psa10PriceHKD),
      remaining: String(counts[i]),
    })),
    aiFields: [],
    source: `${pool.title}（即時數據）`,
  })
}

export function PoolCard({ pool, isAdmin }: { pool: LivePool; isAdmin: boolean }) {
  const router = useRouter()
  const remaining = remainingCount(pool)
  const sold = pool.total - remaining
  const pct = pool.total > 0 ? (remaining / pool.total) * 100 : 0
  const byLocation = soldByLocation(pool)

  return (
    <article className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-5 md:p-6">
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <PosterPanel pool={pool} isAdmin={isAdmin} />

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={cn('rounded-full px-2.5 py-0.5 font-medium', statusStyles[pool.status])}>{pool.status}</span>
            <span className="rounded-full border border-border px-2.5 py-0.5">第 {pool.round} 彈</span>
            <span className="text-muted-foreground">每包 {formatHKD(pool.pricePerPack)}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-navy text-balance">{pool.title}</h2>
          <p className="rounded-lg bg-highlight/20 px-3 py-2 text-sm">{pool.highlight}</p>
          <p className="w-fit rounded-full border border-steel/30 bg-ice px-3 py-1 text-xs text-steel">
            {pool.bundles.map((b) => `$${b.price}/${b.qty}包`).join(' · ')}
          </p>

          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-ice/40 p-4">
            <p className="text-xs text-muted-foreground">即時剩餘</p>
            <p className="text-3xl font-black text-navy tabular-nums" aria-live="polite">
              剩餘 {remaining} <span className="text-steel/70">/ {pool.total} 包</span>
            </p>
            <div
              className="h-2 overflow-hidden rounded-full bg-border"
              role="progressbar"
              aria-label="剩餘比例"
              aria-valuenow={Math.round(pct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-steel transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>剩餘 {pct.toFixed(0)}%</span>
              <span>已售 {sold} 包</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="eyebrow">各點售出 · BY LOCATION</p>
            <div className="flex flex-wrap gap-2 text-xs">
              {Object.entries(byLocation).map(([loc, n]) => (
                <span key={loc} className="rounded-full border border-border px-3 py-1">
                  {loc} {n} 包
                </span>
              ))}
            </div>
          </div>

          <SalesFeed pool={pool} />

          {pool.status !== '已完售' && (
            <button
              type="button"
              onClick={() => {
                loadIntoCalculator(pool)
                router.push('/pool')
              }}
              className="flex h-10 w-fit items-center gap-2 rounded-full bg-highlight px-4 text-sm font-medium text-highlight-foreground shadow-md shadow-highlight/30"
            >
              <Calculator className="size-4" aria-hidden="true" />
              載入至計池計算機試算 EV
            </button>
          )}
        </div>
      </div>

      <NumberGrid pool={pool} isAdmin={isAdmin} />

      {isAdmin && <AdminConsole pool={pool} />}
    </article>
  )
}
