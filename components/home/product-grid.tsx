'use client'

import Image from 'next/image'
import { useState } from 'react'
import { MessageCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { IG_DM_URL, IG_HANDLE, formatHKD, products, type Product } from '@/lib/shop-data'
import { addToCart } from '@/lib/cart-store'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

const filters = ['全部', 'Pokémon', 'Digimon', 'One Piece'] as const

const badgeStyles: Record<string, string> = {
  現貨: 'bg-success/10 text-success',
  原盒有膜: 'bg-ice text-steel',
  'PSA 10': 'bg-navy text-navy-foreground',
}

export function ProductGrid() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('全部')
  const list = filter === '全部' ? products : products.filter((p) => p.game === filter)

  async function reserve(p: Product) {
    const ok = await copyText(`你好 @${IG_HANDLE}，我想預留「${p.name}」（${formatHKD(p.priceHKD)}），請問仲有冇貨？`)
    toast.success(ok ? '已複製預留訊息，貼上 IG DM 即可' : '開啟 IG DM 中')
    window.open(IG_DM_URL, '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="catalog" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="eyebrow">卡店現貨 · IN STOCK</p>
          <h2 className="text-3xl font-bold tracking-tight text-navy">今期上架</h2>
        </div>
        <div role="group" aria-label="篩選遊戲" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs transition-colors',
                filter === f ? 'border-navy bg-navy text-navy-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative aspect-[4/3] bg-muted">
              <Image src={p.image} alt={p.nameEn} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {p.badges.map((b) => (
                  <span key={b} className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-medium', badgeStyles[b])}>
                    {b}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="flex flex-col gap-0.5">
                <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">{p.game}</p>
                <h3 className="font-bold text-foreground">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{p.nameEn}</p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.note}</p>
              <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                <span className="text-xl font-bold text-navy tabular-nums">{formatHKD(p.priceHKD)}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({ id: p.id, name: p.name, priceHKD: p.priceHKD })
                      toast.success(`已加入購物：${p.name}`)
                    }}
                    className="flex size-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span className="sr-only">加入購物 {p.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => reserve(p)}
                    className="flex h-9 items-center gap-1.5 rounded-full bg-navy px-3.5 text-xs font-medium text-navy-foreground hover:opacity-90"
                  >
                    <MessageCircle className="size-3.5" aria-hidden="true" />
                    IG DM 預留
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
