import Link from 'next/link'
import { booths, IG_HANDLE, IG_PROFILE_URL } from '@/lib/shop-data'
import { AdminLogin } from './admin-login'

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:flex-row md:justify-between md:px-6">
        <div className="flex max-w-sm flex-col gap-2">
          <p className="flex items-baseline gap-1.5">
            <span className="font-bold">chill.gbear</span>
            <span className="text-xs text-muted-foreground">抽之啤</span>
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            收藏級卡牌，明碼實價。所有卡包均附實體卡牌，總數及剩餘數量公開透明。
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow">門市 BOOTHS</p>
          {booths.map((b) => (
            <p key={b.id} className="text-muted-foreground">
              {b.district} {b.mall} · {b.detail}
            </p>
          ))}
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow">聯絡 CONTACT</p>
          <a href={IG_PROFILE_URL} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
            Instagram @{IG_HANDLE}
          </a>
          <Link href="/buyback#terms" className="text-muted-foreground hover:text-foreground">
            盲盒銷售條款及透明度聲明
          </Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between border-t border-border px-4 py-4 text-xs text-muted-foreground md:px-6">
        <span>© 2026 chill.gbear 抽之啤</span>
        <AdminLogin />
      </div>
    </footer>
  )
}
