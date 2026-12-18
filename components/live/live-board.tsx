'use client'

import { useEffect, useRef } from 'react'
import { Download, Plus, RefreshCw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { addPool, liveStore, replaceAllPools, type LivePool } from '@/lib/live-store'
import { useIsAdmin } from '@/lib/admin-store'
import { PoolCard } from './pool-card'

export function LiveBoard() {
  const pools = liveStore.useStore()
  const isAdmin = useIsAdmin()
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => liveStore.resync(), 10_000)
    return () => window.clearInterval(timer)
  }, [])

  function exportAll() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), pools }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chillgbear-live-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('已匯出所有紀錄')
  }

  async function importAll(file: File | undefined) {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as { pools?: LivePool[] }
      if (!Array.isArray(parsed.pools) || !parsed.pools.every((p) => p.id && Array.isArray(p.sales))) throw new Error()
      replaceAllPools(parsed.pools)
      toast.success(`已同步 ${parsed.pools.length} 輪抽池`)
    } catch {
      toast.error('檔案格式唔啱')
    }
  }

  return (
    <>
      <section className="ice-hero border-b border-border/60">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-10 md:px-6">
          <span className="flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            即時同步中 · 每 10 秒自動更新
          </span>
          <h1 className="text-4xl font-black tracking-tight text-navy md:text-5xl">
            超值卡包 <span className="text-steel">即時剩餘</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            每包保證附實體卡牌，總數同剩餘數量全公開。揀號碼預留，再 IG DM 用 PayMe / FPS 付款。
          </p>
        </div>
      </section>

      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 md:px-6">
        {isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-steel/40 bg-ice/60 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-card px-3 py-1 text-xs text-muted-foreground">店主模式</span>
              <button
                type="button"
                onClick={() => {
                  addPool()
                  toast.success('已新增一輪抽池')
                }}
                className="flex h-8 items-center gap-1 rounded-full bg-navy px-3 text-xs font-medium text-navy-foreground"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                新增一輪抽池
              </button>
              <button
                type="button"
                onClick={() => {
                  liveStore.resync()
                  toast('已重新同步')
                }}
                className="flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                重新同步
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportAll} className="flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs">
                <Download className="size-3.5" aria-hidden="true" />
                匯出所有紀錄
              </button>
              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs"
              >
                <Upload className="size-3.5" aria-hidden="true" />
                上傳雲端同步
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => {
                  importAll(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>
        )}

        {pools.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">暫時未有進行中嘅抽池。</p>
        ) : (
          pools.map((pool) => <PoolCard key={pool.id} pool={pool} isAdmin={isAdmin} />)
        )}
      </div>
    </>
  )
}
