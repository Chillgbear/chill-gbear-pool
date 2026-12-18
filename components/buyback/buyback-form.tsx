'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { IG_DM_URL, IG_HANDLE } from '@/lib/shop-data'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

const games = ['Pokémon', 'Digimon', 'One Piece', '其他'] as const
const conditions = ['PSA 10', 'PSA 9 或以下', '裸卡 NM 近全新', '裸卡 有輕微白邊', '原盒有膜'] as const

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

export function BuybackForm() {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const game = String(data.get('game') ?? '')
    const cardName = String(data.get('cardName') ?? '').trim()
    const condition = String(data.get('condition') ?? '')
    const price = String(data.get('price') ?? '').trim()
    const contact = String(data.get('contact') ?? '').trim()

    const next: Record<string, string> = {}
    if (cardName.length < 2 || cardName.length > 120) next.cardName = '請輸入卡名（2–120 字）'
    if (price && !/^\d{1,7}$/.test(price)) next.price = '請輸入整數 HK$ 金額'
    if (!/^(@?[A-Za-z0-9._]{2,30}|\+?\d{8,12})$/.test(contact)) next.contact = '請輸入 IG 帳號或 8 位 WhatsApp 電話'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const message = [
      `你好 @${IG_HANDLE}，我想放卡：`,
      `遊戲：${game}`,
      `卡名：${cardName}`,
      `狀態：${condition}`,
      `期望價錢：${price ? `HK$${price}` : '請報價'}`,
      `聯絡：${contact}`,
    ].join('\n')
    const ok = await copyText(message)
    toast.success(ok ? '已複製收卡查詢，貼上 IG DM 並附上卡牌相片' : '請手動複製查詢內容')
    setSent(true)
    window.open(IG_DM_URL, '_blank', 'noopener,noreferrer')
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold text-navy">收卡查詢</h2>
        <p className="text-sm text-muted-foreground">提交後會複製查詢並開啟 IG DM，記得附上正反面相片。</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="卡牌遊戲" sub="GAME" htmlFor="game">
          <select id="game" name="game" className={selectClass} defaultValue="Pokémon">
            {games.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
        <Field label="狀態" sub="CONDITION" htmlFor="condition">
          <select id="condition" name="condition" className={selectClass} defaultValue="裸卡 NM 近全新">
            {conditions.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="卡名" sub="CARD NAME" htmlFor="cardName" error={errors.cardName}>
        <Input id="cardName" name="cardName" placeholder="例如 Pikachu ex SAR 132/106" className="h-11" aria-invalid={Boolean(errors.cardName)} maxLength={120} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="期望價錢" sub="HK$" htmlFor="price" error={errors.price}>
          <Input id="price" name="price" inputMode="numeric" placeholder="留空即請店主報價" className="h-11" aria-invalid={Boolean(errors.price)} />
        </Field>
        <Field label="IG / WhatsApp" sub="CONTACT" htmlFor="contact" error={errors.contact}>
          <Input id="contact" name="contact" placeholder="@yourname 或 91234567" className="h-11" aria-invalid={Boolean(errors.contact)} />
        </Field>
      </div>

      <button
        type="submit"
        className="flex h-11 items-center justify-center gap-2 rounded-full bg-highlight text-sm font-medium text-highlight-foreground shadow-lg shadow-highlight/30 hover:-translate-y-0.5 transition-transform"
      >
        <Send className="size-4" aria-hidden="true" />
        提交收卡查詢
      </button>
      {sent && (
        <p role="status" className="rounded-lg bg-success/10 p-3 text-sm text-success">
          查詢已準備好，喺 IG DM 貼上即可。店主一般一個工作天內回覆。
        </p>
      )}
    </form>
  )
}

function Field({
  label,
  sub,
  htmlFor,
  error,
  children,
}: {
  label: string
  sub: string
  htmlFor: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="flex items-baseline gap-1.5">
        {label}
        <span className="text-[10px] font-normal tracking-[0.18em] text-muted-foreground">{sub}</span>
      </Label>
      {children}
      {error && <p className={cn('text-xs text-destructive')}>{error}</p>}
    </div>
  )
}
