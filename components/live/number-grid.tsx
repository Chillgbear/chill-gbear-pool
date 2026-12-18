'use client'

import { useState } from 'react'
import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { soldNumbers, toggleNumber, type LivePool, type SaleLocation } from '@/lib/live-store'
import { IG_DM_URL, IG_HANDLE, formatHKD } from '@/lib/shop-data'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { adminLocationStore } from './admin-location'

const FULFILLMENT = ['旺角 La caSe 自取', '觀塘 KTG18 / 格格掂 自取', '順豐速運到付'] as const

export function bundleTotal(pool: LivePool, qty: number) {
  const bundles = [...pool.bundles].sort((a, b) => b.qty - a.qty)
  let left = qty
  let total = 0
  for (const b of bundles) {
    while (left >= b.qty) {
      total += b.price
      left -= b.qty
    }
  }
  return total + left * pool.pricePerPack
}

export function NumberGrid({ pool, isAdmin }: { pool: LivePool; isAdmin: boolean }) {
  const sold = soldNumbers(pool)
  const [picked, setPicked] = useState<number[]>([])
  const [fulfillment, setFulfillment] = useState<(typeof FULFILLMENT)[number]>(FULFILLMENT[0])
  const adminLocation = adminLocationStore.useStore()
  const validPicked = picked.filter((n) => !sold.has(n))

  function tap(n: number) {
    if (isAdmin) {
      toggleNumber(pool.id, n, adminLocation as SaleLocation)
      return
    }
    if (sold.has(n)) return
    setPicked((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)))
  }

  async function copyOrder() {
    const nums = validPicked.map((n) => `#${String(n).padStart(2, '0')}`).join(', ')
    const text = [
      `你好 @${IG_HANDLE}，我想預留 ${pool.title}：`,
      `號碼：${nums}（共 ${validPicked.length} 包）`,
      `金額：${formatHKD(bundleTotal(pool, validPicked.length))}`,
      `取貨：${fulfillment}`,
      '付款方式：PayMe / FPS',
    ].join('\n')
    const ok = await copyText(text)
    toast.success(ok ? '已複製訂單，貼上 IG DM 並完成付款' : '請手動複製訂單')
    window.open(IG_DM_URL, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="flex flex-col gap-4 border-t border-dashed border-border pt-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow">揀號預留 · PICK YOUR PACK</p>
          <p className="text-xs text-muted-foreground">
            {isAdmin ? `店主模式：撳號碼即切換已售／可售（記錄於 ${adminLocation}）` : '撳可售號碼加入預留，灰色為已售。'}
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="size-3 rounded border border-border bg-card" /> 可售
          </span>
          <span className="flex items-center gap-1">
            <span className="size-3 rounded bg-highlight" /> 已揀
          </span>
          <span className="flex items-center gap-1">
            <span className="size-3 rounded bg-muted-foreground/30" /> 已售
          </span>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 md:grid-cols-[repeat(23,minmax(0,1fr))]">
        {Array.from({ length: pool.total }, (_, i) => i + 1).map((n) => {
          const isSold = sold.has(n)
          const isPicked = validPicked.includes(n)
          return (
            <button
              key={n}
              type="button"
              onClick={() => tap(n)}
              disabled={!isAdmin && isSold}
              aria-pressed={isAdmin ? isSold : isPicked}
              aria-label={`${String(n).padStart(2, '0')} 號${isSold ? '，已售' : isPicked ? '，已揀' : '，可售'}`}
              className={cn(
                'aspect-square rounded-md text-[11px] tabular-nums transition-colors',
                isSold && 'bg-muted-foreground/20 text-muted-foreground line-through',
                isPicked && 'bg-highlight font-bold text-highlight-foreground',
                !isSold && !isPicked && 'border border-border bg-card hover:border-steel hover:text-steel',
                isAdmin && isSold && 'hover:bg-destructive/15',
              )}
            >
              {String(n).padStart(2, '0')}
            </button>
          )
        })}
      </div>

      {!isAdmin && validPicked.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl bg-navy p-4 text-navy-foreground md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              已揀 <span className="font-bold">{validPicked.length}</span> 包 · 合共{' '}
              <span className="font-bold text-highlight">{formatHKD(bundleTotal(pool, validPicked.length))}</span>
            </p>
            <div role="radiogroup" aria-label="取貨方式" className="flex flex-wrap gap-1.5">
              {FULFILLMENT.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={fulfillment === f}
                  onClick={() => setFulfillment(f)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs',
                    fulfillment === f ? 'bg-navy-foreground text-navy' : 'border border-navy-foreground/30',
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={copyOrder}
            className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-highlight px-5 text-sm font-medium text-highlight-foreground"
          >
            <Copy className="size-4" aria-hidden="true" />
            複製訂單 · IG DM 付款
          </button>
        </div>
      )}
    </div>
  )
}
