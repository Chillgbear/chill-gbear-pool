import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getVerdict, type EvResult } from '@/lib/pool-math'
import { cn } from '@/lib/utils'

const toneStyles = {
  great: 'border-success/40 bg-success/10',
  fair: 'border-highlight bg-highlight/15',
  pricey: 'border-highlight/60 bg-highlight/10',
  trap: 'border-destructive/40 bg-destructive/10',
} as const

export function VerdictPanel({ raw, psa }: { raw: EvResult; psa: EvResult }) {
  const verdict = raw.ready ? getVerdict(raw.returnRate) : null

  return (
    <div className="flex flex-col gap-4">
      <div className={cn('flex flex-col gap-2 rounded-2xl border p-5', verdict ? toneStyles[verdict.tone] : 'border-border bg-card')}>
        <p className="eyebrow">抽池結論 · VERDICT</p>
        <p className="text-2xl font-black text-navy" aria-live="polite">
          {verdict ? verdict.label : '等你填資料'}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {verdict
            ? `裸卡回本率 ${raw.returnRate.toFixed(1)}%，PSA 10 回本率 ${psa.returnRate.toFixed(1)}%。${verdict.description}`
            : '≥100% 極高性價比 · 80–99% 合理可玩 · 60–79% 偏貴慎入 · <60% 伏池警告'}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl bg-highlight p-5 text-highlight-foreground">
        <p className="font-bold text-pretty">想玩高回本明池或大獎套現？睇下 chill.gbear 今期實物盲盒 / 現金收卡</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/live" className="flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-xs font-medium text-navy-foreground">
            今期實物盲盒 LIVE
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link href="/buyback" className="flex h-9 items-center gap-1.5 rounded-full border border-navy/30 px-4 text-xs font-medium">
            現金收卡 BUYBACK
          </Link>
        </div>
      </div>
    </div>
  )
}
