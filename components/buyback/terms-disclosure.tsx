import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const sections = [
  {
    title: '每包均保證附實體卡牌',
    body: '所有 chill.gbear 超值卡包均為實物商品銷售，每一包都保證包含最少一張實體卡牌（保底卡），買家付款即獲得實物，並非購買中獎機會。',
  },
  {
    title: '總數及剩餘數量事先公開',
    body: '每一輪卡包的總數量、獎品內容及其數量於開賣前公開列明，並喺「即時 LIVE」頁面實時更新已售及剩餘數量，確保商品說明真確，符合《商品說明條例》（第 362 章）要求，不作任何虛假或具誤導性的商品說明。',
  },
  {
    title: '不設現金獎品或博彩機制',
    body: '本店不提供任何直接現金獎品、不設回購保證、亦不設任何形式的賭博或抽獎換現金機制。收卡服務屬獨立的二手卡牌買賣，與卡包銷售無關，價錢按市場行情另行報價。',
  },
  {
    title: '市價僅供參考',
    body: '頁面所示 SNKRDUNK 裸卡及 PSA 10 市價僅為參考，卡牌價值會隨市場波動，不構成任何投資建議或回報保證。',
  },
  {
    title: '退換及爭議',
    body: '卡包一經拆封恕不退換。如對商品內容有疑問，請保留包裝並於 7 日內 IG DM @chill.gbear，店主會盡快跟進。',
  },
]

export function TermsDisclosure() {
  return (
    <section id="terms" aria-labelledby="terms-title" className="flex scroll-mt-24 flex-col gap-4 rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="flex flex-col gap-1">
        <p className="eyebrow">TERMS · CAP. 362</p>
        <h2 id="terms-title" className="text-xl font-bold text-navy">
          盲盒銷售條款及透明度聲明
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          依照香港《商品說明條例》（第 362 章）原則編寫，購買前請細閱。
        </p>
      </div>
      <Accordion defaultValue={['0']}>
        {sections.map((s, i) => (
          <AccordionItem key={s.title} value={String(i)}>
            <AccordionTrigger className="text-sm">{s.title}</AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{s.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
