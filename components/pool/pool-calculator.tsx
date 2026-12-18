'use client'

import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { computeEv } from '@/lib/pool-math'
import { draftToInputs, emptyDraft, emptyPrize, poolDraftStore, type PoolDraft, type PrizeDraft } from '@/lib/pool-input-store'
import { cn } from '@/lib/utils'
import { ScanUpload } from './scan-upload'
import { EvSummaryCard } from './ev-summary-card'
import { VerdictPanel } from './verdict-panel'

type MainField = 'total' | 'left' | 'price'

function update(patch: Partial<PoolDraft> | ((d: PoolDraft) => Partial<PoolDraft>)) {
  poolDraftStore.set((d) => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) }))
}

function setMain(field: MainField, value: string) {
  update((d) => ({ [field]: value.replace(/[^\d.]/g, ''), aiFields: d.aiFields.filter((f) => f !== field) }))
}

function setPrize(id: string, patch: Partial<PrizeDraft>) {
  update((d) => ({ prizes: d.prizes.map((p) => (p.id === id ? { ...p, ...patch, ai: false } : p)) }))
}

export function PoolCalculator() {
  const draft = poolDraftStore.useStore()
  const inputs = draftToInputs(draft)
  const raw = computeEv(inputs, 'rawPriceHKD')
  const psa = computeEv(inputs, 'psa10PriceHKD')
  const hasAi = draft.aiFields.length > 0 || draft.prizes.some((p) => p.ai)

  return (
    <section aria-label="抽池計算機" className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-6 self-start rounded-2xl border border-border bg-card p-5 md:p-6">
        <ScanUpload />

        {draft.source && (
          <p className="rounded-lg bg-ice px-3 py-2 text-xs text-steel">已載入：{draft.source}</p>
        )}
        {hasAi && (
          <p className="flex items-center gap-1.5 rounded-lg bg-highlight/20 px-3 py-2 text-xs text-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            黃框為 AI 識別數值，請逐項核對，改過嘅欄位會自動取消標記。
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="池的總數量" sub="TOTAL" unit="抽" placeholder="300" value={draft.total} ai={draft.aiFields.includes('total')} onChange={(v) => setMain('total', v)} />
          <NumberField label="剩餘數量" sub="LEFT" unit="抽" placeholder="120" value={draft.left} ai={draft.aiFields.includes('left')} onChange={(v) => setMain('left', v)} />
        </div>
        <NumberField label="每抽價錢" sub="PRICE / DRAW" unit="HK$" placeholder="50" value={draft.price} ai={draft.aiFields.includes('price')} onChange={(v) => setMain('price', v)} />

        <div className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-sm font-medium">獎品價值</p>
              <p className="text-[10px] tracking-[0.18em] text-muted-foreground">PRIZES LEFT · SNKRDUNK 裸卡 + PSA 10</p>
            </div>
            <button
              type="button"
              onClick={() => update((d) => ({ prizes: [...d.prizes, emptyPrize()] }))}
              className="flex h-8 items-center gap-1 rounded-full border border-border px-3 text-xs hover:bg-muted"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              加一項
            </button>
          </div>

          <ul className="flex flex-col gap-3">
            {draft.prizes.map((p, i) => (
              <li key={p.id} className={cn('flex flex-col gap-3 rounded-xl border bg-ice/50 p-3', p.ai ? 'border-highlight' : 'border-border')}>
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`prize-name-${p.id}`}>
                    獎品 {i + 1} 名稱
                  </label>
                  <input
                    id={`prize-name-${p.id}`}
                    value={p.name}
                    maxLength={120}
                    onChange={(e) => setPrize(p.id, { name: e.target.value })}
                    placeholder={`獎品 ${i + 1}（卡名，例如 Pikachu ex SAR）`}
                    className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                  {p.ai && <span className="shrink-0 rounded-full bg-highlight/30 px-2 py-0.5 text-[10px]">AI 識別 — 請核對</span>}
                  <button
                    type="button"
                    disabled={draft.prizes.length === 1}
                    onClick={() => update((d) => ({ prizes: d.prizes.filter((x) => x.id !== p.id) }))}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-destructive disabled:opacity-30"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    <span className="sr-only">刪除獎品 {i + 1}</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <MiniField label="裸卡市價 (RAW HK$)" value={p.raw} onChange={(v) => setPrize(p.id, { raw: v })} />
                  <MiniField label="PSA 10 市價 (HK$)" value={p.psa10} onChange={(v) => setPrize(p.id, { psa10: v })} />
                  <MiniField label="剩餘張數" value={p.remaining} onChange={(v) => setPrize(p.id, { remaining: v })} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
          <p className="text-xs leading-relaxed text-muted-foreground">數字只留喺你部機；上傳嘅截圖只用嚟分析，唔會存落資料庫。</p>
          <button
            type="button"
            onClick={() => poolDraftStore.set({ ...emptyDraft, prizes: [emptyPrize()] })}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-4 text-xs hover:bg-muted"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            重設
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <EvSummaryCard title="裸卡市價評估" sub="RAW EV" result={raw} prefix="" />
        <EvSummaryCard title="PSA 10 鑑定市價評估" sub="PSA 10 EV" result={psa} prefix="PSA 10 " />
        <VerdictPanel raw={raw} psa={psa} />
      </div>
    </section>
  )
}

function NumberField({
  label,
  sub,
  unit,
  placeholder,
  value,
  ai,
  onChange,
}: {
  label: string
  sub: string
  unit: string
  placeholder: string
  value: string
  ai: boolean
  onChange: (v: string) => void
}) {
  const id = `field-${sub.replace(/\W/g, '').toLowerCase()}`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-sm font-medium">
        {label}
        <span className="text-[10px] font-normal tracking-[0.18em] text-muted-foreground">{sub}</span>
        {ai && <span className="ml-auto rounded-full bg-highlight/30 px-2 py-0.5 text-[10px] font-normal">AI 識別 — 請核對</span>}
      </label>
      <div
        className={cn(
          'flex h-11 items-center rounded-lg border bg-ice/60 px-3 focus-within:ring-3 focus-within:ring-ring/40',
          ai ? 'border-highlight' : 'border-border',
        )}
      >
        <input
          id={id}
          inputMode="decimal"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm tabular-nums outline-none placeholder:text-muted-foreground/70"
        />
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>
    </div>
  )
}

function MiniField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-0.5 rounded-lg border border-border bg-card px-2.5 py-1.5">
      <span className="truncate text-[10px] text-muted-foreground">{label}</span>
      <input
        inputMode="decimal"
        value={value}
        placeholder="0"
        onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ''))}
        className="w-full bg-transparent text-sm tabular-nums outline-none placeholder:text-muted-foreground/60"
      />
    </label>
  )
}
