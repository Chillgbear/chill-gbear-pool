import { MapPin, MessageCircle } from 'lucide-react'
import { booths, IG_DM_URL } from '@/lib/shop-data'

export function BoothCards() {
  return (
    <section aria-labelledby="booths-title" className="border-t border-border bg-ice/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:px-6">
        <div className="flex flex-col gap-2">
          <p className="eyebrow">實體格仔 · PHYSICAL BOOTHS</p>
          <h2 id="booths-title" className="text-3xl font-bold tracking-tight text-navy">
            即場睇貨
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {booths.map((b) => (
            <article key={b.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ice text-steel">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold">
                    {b.district} {b.mall}
                  </h3>
                  <p className="text-sm text-muted-foreground">{b.detail}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                想睇指定卡？到店前 IG DM 我哋，店主會預先放好喺格仔等你。
              </p>
              <a
                href={IG_DM_URL}
                target="_blank"
                rel="noreferrer"
                className="flex h-10 w-fit items-center gap-2 rounded-full bg-navy px-4 text-sm font-medium text-navy-foreground hover:opacity-90"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                IG DM 問 {b.code} 存貨
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
