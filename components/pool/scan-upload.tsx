'use client'

import { useEffect, useRef, useState } from 'react'
import { ImageUp, Loader2, ScanLine } from 'lucide-react'
import { toast } from 'sonner'
import { newPrizeId, poolDraftStore, type PoolDraft } from '@/lib/pool-input-store'
import { cn } from '@/lib/utils'

const MAX_RAW_BYTES = 4 * 1024 * 1024

function readAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

async function prepareImage(file: File) {
  if (file.size <= MAX_RAW_BYTES && /image\/(png|jpe?g|webp)/.test(file.type)) return readAsDataUrl(file)

  // Only oversized or unusual formats are re-encoded, keeping up to 2560px so small text stays legible.
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.92)
}

type ScanResult = {
  total: number | null
  remaining: number | null
  pricePerDraw: number | null
  prizes: { name: string; remaining: number; rawPriceHKD: number; psa10PriceHKD: number }[]
  notes: string
}

function applyResult(result: ScanResult) {
  const aiFields: PoolDraft['aiFields'] = []
  poolDraftStore.set((d) => {
    const next: PoolDraft = { ...d, source: 'AI 截圖識別' }
    if (result.total !== null) {
      next.total = String(result.total)
      aiFields.push('total')
    }
    if (result.remaining !== null) {
      next.left = String(result.remaining)
      aiFields.push('left')
    }
    if (result.pricePerDraw !== null) {
      next.price = String(result.pricePerDraw)
      aiFields.push('price')
    }
    if (result.prizes.length > 0) {
      next.prizes = result.prizes.map((p) => ({
        id: newPrizeId(),
        name: p.name,
        raw: p.rawPriceHKD ? String(p.rawPriceHKD) : '',
        psa10: p.psa10PriceHKD ? String(p.psa10PriceHKD) : '',
        remaining: String(p.remaining),
        ai: true,
      }))
    }
    next.aiFields = aiFields
    return next
  })
}

export function ScanUpload() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  async function handleFile(file: File | undefined | null) {
    if (!file || busy) return
    if (!file.type.startsWith('image/')) {
      toast.error('請上傳圖片檔')
      return
    }
    setBusy(true)
    try {
      const image = await prepareImage(file)
      setPreview(image)
      const res = await fetch('/api/scan-pool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'AI 識別失敗')
      applyResult(data.result as ScanResult)
      toast.success('AI 已自動填表，請核對黃框數字', { description: data.result.notes || undefined })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'AI 識別失敗')
    } finally {
      setBusy(false)
    }
  }

  const handleFileRef = useRef(handleFile)
  handleFileRef.current = handleFile

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const item = Array.from(event.clipboardData?.items ?? []).find((i) => i.type.startsWith('image/'))
      if (!item) return
      event.preventDefault()
      handleFileRef.current(item.getAsFile())
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFile(e.dataTransfer.files?.[0])
      }}
      className={cn(
        'flex items-center gap-4 rounded-xl border border-dashed p-4 transition-colors',
        dragging ? 'border-steel bg-ice' : 'border-steel/40 bg-ice/50',
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card text-steel">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="已上傳嘅抽池截圖" className="size-full object-cover" />
        ) : (
          <ImageUp className="size-5" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">📸 上傳抽池截圖，AI 自動填表</p>
        <p className="text-xs text-muted-foreground">拖放圖片、手機影相，或者 Ctrl+V 貼上截圖。</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-navy px-4 text-xs font-medium text-navy-foreground disabled:opacity-70"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <ScanLine className="size-3.5" aria-hidden="true" />}
        {busy ? '識別中…' : '揀圖／影相'}
      </button>
    </div>
  )
}
