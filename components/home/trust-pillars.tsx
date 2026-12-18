const pillars = [
  { zh: '收藏級玩家', en: 'COLLECTORS', body: 'PSA 10 鑑定卡、絕版原盒，逐張店主親自驗卡。' },
  { zh: '剛入坑新手', en: 'NEW TO THE HOBBY', body: '由平價單卡開始，店主教你分辨版本同狀態。' },
  { zh: '送禮之選', en: 'GIFTING', body: '原盒有膜、鑑定卡磚，送禮體面又保值。' },
]

export function TrustPillars() {
  return (
    <section aria-label="服務對象" className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-3 md:px-6">
        {pillars.map((p) => (
          <div key={p.en} className="flex flex-col gap-1.5">
            <p className="flex items-baseline gap-2 text-sm font-medium">
              {p.zh}
              <span className="text-[10px] font-normal tracking-[0.2em] text-muted-foreground">{p.en}</span>
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
