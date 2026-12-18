'use client'

import { Minus, Plus, ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { cartStore, clearCart, setCartQty } from '@/lib/cart-store'
import { IG_DM_URL, IG_HANDLE, formatHKD } from '@/lib/shop-data'
import { copyText } from '@/lib/clipboard'

export function CartSheet() {
  const items = cartStore.useStore()
  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + i.qty * i.priceHKD, 0)

  async function sendOrder() {
    const lines = items.map((i) => `· ${i.name} x${i.qty}（${formatHKD(i.priceHKD * i.qty)}）`)
    const text = [`你好 @${IG_HANDLE}，我想預留：`, ...lines, `合共 ${formatHKD(total)}`, '取貨方式：（自取 / 順豐到付）'].join(
      '\n',
    )
    const ok = await copyText(text)
    toast.success(ok ? '已複製訂單，貼上 IG DM 即可' : '請手動複製訂單內容')
    window.open(IG_DM_URL, '_blank', 'noopener,noreferrer')
  }

  return (
    <Sheet>
      <SheetTrigger
        render={
          <button
            type="button"
            className="relative flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-sm font-medium text-navy-foreground transition-opacity hover:opacity-90"
          />
        }
      >
        <ShoppingBag className="size-4" aria-hidden="true" />
        購物
        {count > 0 && (
          <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-highlight text-[10px] font-bold text-highlight-foreground">
            {count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>購物清單</SheetTitle>
          <SheetDescription>揀好之後一鍵複製訂單，再 IG DM @{IG_HANDLE} 用 PayMe / FPS 付款。</SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4">
          {items.length === 0 ? (
            <p className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">清單仲係空嘅，去卡店睇下貨啦。</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{formatHKD(item.priceHKD)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`減少 ${item.name}`}
                    onClick={() => setCartQty(item.id, item.qty - 1)}
                  >
                    <Minus />
                  </Button>
                  <span className="w-6 text-center text-sm tabular-nums">{item.qty}</span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`增加 ${item.name}`}
                    onClick={() => setCartQty(item.id, item.qty + 1)}
                  >
                    <Plus />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-border p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">合共</span>
            <span className="text-lg font-bold">{formatHKD(total)}</span>
          </div>
          <Button
            className="h-11 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90"
            disabled={items.length === 0}
            onClick={sendOrder}
          >
            複製訂單並 IG DM 落單
          </Button>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              清空清單
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
