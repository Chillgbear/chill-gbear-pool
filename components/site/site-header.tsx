'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Camera as Instagram } from 'lucide-react'
import { IG_PROFILE_URL } from '@/lib/shop-data'
import { cn } from '@/lib/utils'
import { CartSheet } from './cart-sheet'

const links = [
  { href: '/', zh: '卡店', en: 'SHOP' },
  { href: '/buyback', zh: '收卡', en: 'BUYBACK' },
  { href: '/pool', zh: '計池', en: 'POOL' },
  { href: '/live', zh: '即時', en: 'LIVE' },
]

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-baseline gap-1.5" aria-label="chill.gbear 抽之啤 主頁">
          <span className="text-base font-bold tracking-tight text-foreground">chill.gbear</span>
          <span className="text-xs text-muted-foreground">抽之啤</span>
        </Link>

        <nav aria-label="主選單" className="hidden items-center gap-7 md:flex">
          {links.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-baseline gap-1 text-sm transition-colors hover:text-foreground',
                  active ? 'font-medium text-foreground' : 'text-muted-foreground',
                )}
              >
                {link.zh}
                <span className="text-[10px] tracking-[0.18em]">{link.en}</span>
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={IG_PROFILE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
          >
            <Instagram className="size-4" aria-hidden="true" />
            <span className="sr-only">Instagram @chill.gbear</span>
          </a>
          <CartSheet />
        </div>
      </div>

      <nav aria-label="主選單（手機）" className="flex items-center justify-around border-t border-border/70 md:hidden">
        {links.map((link) => {
          const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center py-2 text-sm',
                active ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
            >
              {link.zh}
              <span className="text-[9px] tracking-[0.18em]">{link.en}</span>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
