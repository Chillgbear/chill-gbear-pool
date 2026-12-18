import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function HomeHero() {
  return (
    <section className="ice-hero border-b border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center md:gap-16 md:px-6 md:py-20">
        <div className="flex flex-col gap-6">
          <p className="eyebrow">旺角 信和中心 · 觀塘廣場</p>
          <h1 className="text-5xl leading-tight font-black tracking-tight text-balance text-navy md:text-6xl">
            收藏級卡牌
            <br />
            <span className="text-steel">明碼實價</span>
          </h1>
          <p className="eyebrow">POKÉMON · DIGIMON · ONE PIECE</p>
          <p className="max-w-md text-sm leading-relaxed text-pretty text-muted-foreground md:text-base">
            一齊搵你下一張心頭好！chill.gbear 抽之啤 專營日版單卡、原盒同鑑定卡，全部經店主檢驗。旺角同觀塘門市即場睇貨，亦可落單寄送。
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="#catalog"
              className="flex h-11 items-center gap-2 rounded-full bg-highlight px-6 text-sm font-medium text-highlight-foreground shadow-lg shadow-highlight/30 transition-transform hover:-translate-y-0.5"
            >
              入卡店睇貨
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/buyback"
              className="text-sm text-steel underline decoration-steel/40 underline-offset-4 hover:decoration-steel"
            >
              有卡想放？我哋收卡
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-navy shadow-2xl shadow-navy/20">
          <Image
            src="/images/hero-slab.png"
            alt="PSA 鑑定殼內的全息閃卡，置於黑色岩石上"
            width={900}
            height={900}
            priority
            className="aspect-[4/3.6] w-full object-cover"
          />
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-lg bg-card/90 px-3 py-2 text-xs backdrop-blur">
            <span className="font-medium text-foreground">本週精選</span>
            <span className="text-muted-foreground">店主認證</span>
          </div>
        </div>
      </div>
    </section>
  )
}
