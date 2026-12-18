'use client'

import { useState } from 'react'
import { Copy, Pencil, Trophy, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  SALE_LOCATIONS,
  formatSalesLog,
  markHit,
  recordQuickSale,
  resetPool,
  undoLastSale,
  type LivePool,
} from '@/lib/live-store'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { adminLocationStore } from './admin-location'
import { EditRoundDialog } from './edit-round-dialog'

const pill = 'flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs hover:bg-muted disabled:opacity-40'

export function AdminConsole({ pool }: { pool: LivePool }) {
  const location = adminLocationStore.useStore()
  const [custom, setCustom] = useState('')
  const [editing, setEditing] = useState(false)

  function sell(qty: number) {
    if (!Number.isInteger(qty) || qty < 1 || qty > pool.total) {
      toast.error('請輸入有效包數')
      return
    }
    if (recordQuickSale(pool.id, qty, location)) toast.success(`已記錄 ${location} 售出 ${qty} 包`)
    else toast.error('剩餘數量不足')
  }

  async function copyLog(loc?: (typeof SALE_LOCATIONS)[number]['value']) {
    const ok = await copyText(formatSalesLog(pool, loc))
    toast.success(ok ? '已複製銷售紀錄' : '複製失敗')
  }

  return (
    <section aria-label="店主控制台" className="flex flex-col gap-3 border-t border-dashed border-border pt-5">
      <p className="eyebrow">店主控制台 · ADMIN</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-ice/40 p-4">
          <p className="text-xs text-muted-foreground">售出地點</p>
          <div role="radiogroup" aria-label="售出地點" className="flex flex-wrap gap-1.5">
            {SALE_LOCATIONS.map((l) => (
              <button
                key={l.value}
                type="button"
                role="radio"
                aria-checked={location === l.value}
                onClick={() => adminLocationStore.set(l.value)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs',
                  location === l.value ? 'bg-steel/15 font-medium text-steel ring-1 ring-steel/40' : 'border border-border bg-card',
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">一鍵扣減</p>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3].map((n) => (
              <button key={n} type="button" className={pill} onClick={() => sell(n)}>
                − {n} 包
              </button>
            ))}
            <label className="sr-only" htmlFor={`custom-${pool.id}`}>
              自訂包數
            </label>
            <input
              id={`custom-${pool.id}`}
              inputMode="numeric"
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/\D/g, ''))}
              placeholder="自訂"
              className="h-8 w-16 rounded-full border border-border bg-card px-3 text-xs outline-none"
            />
            <button
              type="button"
              className={cn(pill, 'border-navy bg-navy text-navy-foreground hover:bg-navy/90')}
              disabled={!custom}
              onClick={() => {
                sell(Number(custom))
                setCustom('')
              }}
            >
              扣減
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={cn(pill, 'border-highlight bg-highlight/30')}
              onClick={() => (markHit(pool.id) ? toast.success('已標記上一筆為 HIT 大獎') : toast.error('未有銷售紀錄'))}
            >
              <Trophy className="size-3.5" aria-hidden="true" />
              HIT
            </button>
            <button
              type="button"
              className={pill}
              disabled={pool.sales.length === 0}
              onClick={() => undoLastSale(pool.id) && toast('已撤銷上一筆')}
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              撤銷上一筆
            </button>
            <button
              type="button"
              className={cn(pill, 'text-destructive')}
              onClick={() => {
                if (window.confirm(`確定重置「${pool.title}」所有銷售紀錄？`)) {
                  resetPool(pool.id)
                  toast('已重置')
                }
              }}
            >
              重置
            </button>
          </div>
        </div>

        <div className="flex flex-wrap content-start gap-1.5">
          <button type="button" className={pill} onClick={() => copyLog('La Case')}>
            <Copy className="size-3.5" aria-hidden="true" />
            複製 La Case 格仔 銷售紀錄
          </button>
          <button type="button" className={pill} onClick={() => copyLog('KTG18')}>
            <Copy className="size-3.5" aria-hidden="true" />
            複製 KTG18 格仔 銷售紀錄
          </button>
          <button type="button" className={pill} onClick={() => copyLog()}>
            <Copy className="size-3.5" aria-hidden="true" />
            複製全部紀錄
          </button>
          <button type="button" className={pill} onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" aria-hidden="true" />
            編輯輪次資料
          </button>
        </div>
      </div>
      <EditRoundDialog pool={pool} open={editing} onOpenChange={setEditing} />
    </section>
  )
}
