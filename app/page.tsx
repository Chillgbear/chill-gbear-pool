import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { PoolCalculator } from '@/components/pool/pool-calculator'

export const metadata: Metadata = {
  title: '計池 POOL CHECK · chill.gbear 抽之啤',
  description: '上傳抽池截圖，AI 自動填表，即時計算裸卡及 PSA 10 期望值、回本率同大獎命中率。',
}

export default function HomePage() {
  return (
    <>
      <section className="ice-hero border-b border-border/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:items-center md:px-6">
          <div className="flex flex-col gap-4">
            <p className="eyebrow">抽池計算機 · POOL CHECK</p>
            <h1 className="text-4xl font-black tracking-tight text-balance text-navy md:text-5xl">
              呢個池，<span className="text-steel">抵唔抵抽？</span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
              市場上嘅抽池五花八門，同抽之啤一樣：數量固定、獎品公開、抽完即止。上傳截圖或輸入數字，AI 即刻幫你計出裸卡同 PSA 10 真實回本率。
            </p>
            <div className="pt-1">
              <Link
                href="/live"
                className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                睇下 chill.gbear 今期即時明池 →
              </Link>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-2xl shadow-2xl shadow-navy/15">
            <Image
              src="/images/pool-booth.png"
              alt="卡店格仔現場，枱面擺滿卡包同抽池號碼板"
              width={900}
              height={560}
              priority
              className="aspect-[16/10] w-full object-cover"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs text-foreground backdrop-blur">
              抽之啤 POOL 現場
            </span>
          </div>
        </div>
      </section>
      <PoolCalculator />
    </>
  )
}
