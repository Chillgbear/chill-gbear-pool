'use client'

import { useRef, useState } from 'react'
import { ImagePlus, ZoomIn } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { updatePoolDetails, type LivePool } from '@/lib/live-store'

async function compressPoster(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export function PosterPanel({ pool, isAdmin }: { pool: LivePool; isAdmin: boolean }) {
  const [open, setOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative overflow-hidden rounded-2xl bg-navy"
        aria-label={`放大 ${pool.title} 海報`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pool.poster} alt="" className="aspect-[3/4] w-full object-cover transition-transform group-hover:scale-[1.02]" />
        <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-lg bg-navy/85 py-1.5 text-[11px] text-navy-foreground">
          <ZoomIn className="size-3.5" aria-hidden="true" />
          點擊放大海報 (Zoom Poster)
        </span>
      </button>

      {isAdmin && (
        <>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-8 w-fit items-center gap-1 rounded-full border border-border px-3 text-xs hover:bg-muted"
          >
            <ImagePlus className="size-3.5" aria-hidden="true" />
            更換海報
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                updatePoolDetails(pool.id, { poster: await compressPoster(file) })
                toast.success('已更換海報')
              } catch {
                toast.error('讀取圖片失敗')
              }
            }}
          />
        </>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] overflow-auto p-2 sm:max-w-2xl">
          <DialogTitle className="sr-only">{pool.title} 海報</DialogTitle>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pool.poster} alt={`${pool.title} 宣傳海報：${pool.highlight}`} className="w-full rounded-lg" />
        </DialogContent>
      </Dialog>
    </div>
  )
}
