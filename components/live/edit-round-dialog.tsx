'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { deletePool, updatePoolDetails, type LivePool, type PoolPrize, type PoolStatus } from '@/lib/live-store'

const STATUSES: PoolStatus[] = ['熱賣中', '即將開始', '已完售']

function toInt(v: string) {
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0
}

export function EditRoundDialog({
  pool,
  open,
  onOpenChange,
}: {
  pool: LivePool
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>編輯輪次資料</DialogTitle>
        </DialogHeader>
        {open && <EditForm pool={pool} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function EditForm({ pool, onDone }: { pool: LivePool; onDone: () => void }) {
  const [title, setTitle] = useState(pool.title)
  const [highlight, setHighlight] = useState(pool.highlight)
  const [round, setRound] = useState(String(pool.round))
  const [total, setTotal] = useState(String(pool.total))
  const [price, setPrice] = useState(String(pool.pricePerPack))
  const [bundles, setBundles] = useState(pool.bundles.map((b) => `${b.qty}:${b.price}`).join(', '))
  const [status, setStatus] = useState<PoolStatus>(pool.status)
  const [prizes, setPrizes] = useState<PoolPrize[]>(pool.prizes)

  function save() {
    const parsedBundles = bundles
      .split(',')
      .map((s) => s.trim().split(':').map(Number))
      .filter(([q, p]) => Number.isInteger(q) && q > 0 && Number.isFinite(p) && p > 0)
      .map(([qty, price]) => ({ qty, price }))
    const nextTotal = toInt(total)
    if (!title.trim() || nextTotal < 1 || nextTotal > 999) {
      toast.error('請填標題及 1–999 嘅總包數')
      return
    }
    updatePoolDetails(pool.id, {
      title: title.trim().slice(0, 80),
      highlight: highlight.trim().slice(0, 160),
      round: toInt(round),
      total: nextTotal,
      pricePerPack: toInt(price),
      bundles: parsedBundles.length ? parsedBundles : [{ qty: 1, price: toInt(price) }],
      status,
      prizes: prizes.filter((p) => p.name.trim()),
    })
    toast.success('已儲存')
    onDone()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_96px]">
        <Field id="title" label="標題" value={title} onChange={setTitle} />
        <Field id="round" label="第幾彈" value={round} onChange={setRound} numeric />
      </div>
      <Field id="highlight" label="重點介紹" value={highlight} onChange={setHighlight} />
      <div className="grid grid-cols-3 gap-3">
        <Field id="total" label="總包數" value={total} onChange={setTotal} numeric />
        <Field id="price" label="每包 HK$" value={price} onChange={setPrice} numeric />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">狀態</Label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as PoolStatus)}
            className="h-9 rounded-lg border border-input bg-card px-2 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <Field id="bundles" label="組合價（包數:價錢，逗號分隔）" value={bundles} onChange={setBundles} />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">獎品（用於 EV 試算）</p>
          <button
            type="button"
            onClick={() => setPrizes((p) => [...p, { name: '', rawPriceHKD: 0, psa10PriceHKD: 0, count: 1 }])}
            className="flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-xs"
          >
            <Plus className="size-3" aria-hidden="true" />
            加一項
          </button>
        </div>
        {prizes.map((p, i) => (
          <div key={i} className="grid grid-cols-[1fr_72px_72px_52px_32px] items-center gap-1.5">
            <Input aria-label="獎品名稱" value={p.name} placeholder="獎品名稱" onChange={(e) => setPrizes((all) => all.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
            <Input aria-label="裸卡 HK$" inputMode="numeric" value={p.rawPriceHKD || ''} placeholder="裸卡$" onChange={(e) => setPrizes((all) => all.map((x, j) => (j === i ? { ...x, rawPriceHKD: toInt(e.target.value) } : x)))} />
            <Input aria-label="PSA 10 HK$" inputMode="numeric" value={p.psa10PriceHKD || ''} placeholder="PSA$" onChange={(e) => setPrizes((all) => all.map((x, j) => (j === i ? { ...x, psa10PriceHKD: toInt(e.target.value) } : x)))} />
            <Input aria-label="數量" inputMode="numeric" value={p.count} onChange={(e) => setPrizes((all) => all.map((x, j) => (j === i ? { ...x, count: toInt(e.target.value) } : x)))} />
            <button type="button" onClick={() => setPrizes((all) => all.filter((_, j) => j !== i))} className="flex size-8 items-center justify-center text-muted-foreground hover:text-destructive">
              <Trash2 className="size-4" aria-hidden="true" />
              <span className="sr-only">刪除</span>
            </button>
          </div>
        ))}
      </div>

      <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`確定刪除「${pool.title}」？`)) {
              deletePool(pool.id)
              onDone()
            }
          }}
          className="h-9 rounded-full px-4 text-xs text-destructive hover:bg-destructive/10"
        >
          刪除此輪
        </button>
        <button type="button" onClick={save} className="h-9 rounded-full bg-navy px-5 text-sm font-medium text-navy-foreground">
          儲存
        </button>
      </DialogFooter>
    </div>
  )
}

function Field({ id, label, value, onChange, numeric }: { id: string; label: string; value: string; onChange: (v: string) => void; numeric?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} inputMode={numeric ? 'numeric' : undefined} onChange={(e) => onChange(numeric ? e.target.value.replace(/\D/g, '') : e.target.value)} />
    </div>
  )
}
