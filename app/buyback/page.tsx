import type { Metadata } from 'next'
import { BuybackForm } from '@/components/buyback/buyback-form'
import { TermsDisclosure } from '@/components/buyback/terms-disclosure'
import { BoothCards } from '@/components/home/booth-cards'

export const metadata: Metadata = {
  title: '收卡 BUYBACK · chill.gbear 抽之啤',
  description: 'Pokémon、Digimon、One Piece 卡牌現金收購，填表即報價。附盲盒銷售條款及透明度聲明。',
}

export default function BuybackPage() {
  return (
    <>
      <section className="ice-hero border-b border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-14 md:px-6">
          <p className="eyebrow">收卡服務 · BUYBACK</p>
          <h1 className="text-4xl font-black tracking-tight text-balance text-navy md:text-5xl">
            有卡想放？<span className="text-steel">現金收卡</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            填低卡名同狀態，店主會參考 SNKRDUNK 及本地市價，一個工作天內 IG / WhatsApp 回覆報價。旺角或觀塘格仔即場驗卡、即場過數。
          </p>
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:px-6 lg:grid-cols-[1.2fr_1fr]">
        <BuybackForm />
        <TermsDisclosure />
      </div>
      <BoothCards />
    </>
  )
}
