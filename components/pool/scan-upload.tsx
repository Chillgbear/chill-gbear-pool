'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export type ScannedPoolData = {
  total: number | null
  remaining: number | null
  sold: number | null
  pricePerDraw: number | null
  prizes: {
    name: string
    remaining: number
    rawPriceHKD: number
    psa10PriceHKD: number
  }[]
  notes: string
}

type Props = {
  onScanned: (data: ScannedPoolData) => void
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const MAX_DIM = 1600
      let { width, height } = img
      if (width > MAX_DIM || height > MAX_DIM) {
        if (width > height) {
          height = Math.round((height * MAX_DIM) / width)
          width = MAX_DIM
        } else {
          width = Math.round((width * MAX_DIM) / height)
          height = MAX_DIM
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Canvas not supported'))
        return
      }
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('圖片讀取失敗'))
    }
    img.src = objectUrl
  })
}

export function ScanUpload({ onScanned }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        toast.error('請上傳 PNG / JPG / WEBP 圖片')
        return
      }
      setLoading(true)
      try {
        const compressedDataUrl = await compressImageToDataUrl(file)
        setPreview(compressedDataUrl)

        const res = await fetch('/api/scan-pool', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: compressedDataUrl }),
        })

        const rawText = await res.text()
        let payload: { result?: ScannedPoolData; error?: string; model?: string } = {}
        try {
          payload = JSON.parse(rawText)
        } catch {
          throw new Error(res.status === 413 ? '圖片太大，請裁剪後再試' : '伺服器回應異常，請稍後再試')
        }

        if (!res.ok || !payload.result) {
          throw new Error(payload.error || 'AI 識別失敗，請稍後再試或手動填表')
        }

        onScanned(payload.result)
        toast.success('AI 已自動填表，請核對數字！')
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'AI 識別失敗，請稍後再試')
      } finally {
        setLoading(false)
      }
    },
    [onScanned],
  )

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            e.preventDefault()
            void handleFile(file)
            break
          }
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handleFile])

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) void handleFile(file)
      }}
      className={`flex items-center justify-between gap-3 rounded-xl border-2 border-dashed p-3.5 transition-colors ${
        dragOver ? 'border-navy bg-navy/5' : 'border-border bg-muted/40'
      }`}
    >
      <div className="flex items-center gap-3">
        {preview ? (
          <img src={preview} alt="已上傳抽池截圖" className="size-12 rounded-lg border border-border object-cover" />
        ) : (
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-navy/10 text-navy">
            <Sparkles className="size-5" />
          </div>
        )}
        <div className="text-xs">
          <p className="font-semibold text-foreground">上傳抽池截圖，AI 自動填表</p>
          <p className="mt-0.5 text-muted-foreground">拖放圖片、手機影相，或者 Ctrl+V 貼上截圖。</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void handleFile(file)
          e.target.value = ''
        }}
      />

      <Button
        type="button"
        size="sm"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="shrink-0 bg-navy text-white hover:bg-navy/90"
      >
        {loading ? (
          <>
            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
            識別中...
          </>
        ) : (
          <>
            <ImagePlus className="mr-1.5 size-3.5" />
            揀圖 / 影相
          </>
        )}
      </Button>
    </div>
  )
}

      </button>
    </div>
  )
}
