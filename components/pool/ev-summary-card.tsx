import { formatPercent, getVerdict, type EvResult } from '@/lib/pool-math'
import { formatHKD } from '@/lib/shop-data'
import { cn } from '@/lib/utils'

export function EvSummaryCard({ title, sub, result, prefix }: { title: string; sub: string; result: EvResult; prefix: string }) {
  const r = result
  const verdict = r.ready ? getVerdict(r.returnRate) : null
  const money = (v: number) => (r.ready ? formatHKD(Math.round(v)) : '—')

  return (
    <article className="flex flex-col gap-5 rounded-2xl bg-navy p-6 text-navy-foreground">
      <div className="flex flex-col gap-3">
        <p className="text-[10px] tracking-[0.22em] text-navy-foreground/60">
          {title} · {sub}
        </p>
        <span className="w-fit rounded-full bg-navy-foreground/15 px-3 py-1 text-xs font-medium">
          {verdict ? verdict.label : '等資料'}
        </span>
      </div>

      <div className="flex items-end gap-3">
        <span className="text-5xl font-black tabular-nums" aria-live="polite">
          {r.ready ? `${r.returnRate.toFixed(0)}%` : '—'}
        </span>
        <span className="pb-2 text-xs text-navy-foreground/60">{prefix}回本率 · EV ÷ 抽價</span>
      </div>
      <p className="text-sm text-navy-foreground/75">
        {verdict ? verdict.description : '填入剩餘數量與每抽價錢，即刻計件你睇。'}
      </p>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-navy-foreground/15 pt-5">
        <Metric label={`剩餘${prefix}獎品總值`} value={formatHKD(Math.round(r.totalValue))} />
        <Metric label={`每抽${prefix}期望值`} value={money(r.evPerDraw)} />
        <Metric label="每抽價錢" value={r.pricePerDraw > 0 ? formatHKD(r.pricePerDraw) : '—'} />
        <Metric
          label="每抽差額"
          value={r.ready ? `${r.diffPerDraw >= 0 ? '+' : '−'}${formatHKD(Math.abs(Math.round(r.diffPerDraw)))}` : '—'}
          tone={r.ready ? (r.diffPerDraw >= 0 ? 'up' : 'down') : undefined}
        />
        <Metric label="回本機率" value={formatPercent(r.breakEvenChance, r.ready)} />
        <Metric label="大獎命中率" value={formatPercent(r.topPrizeChance, r.ready)} />
      </dl>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-navy-foreground/70">
          <span>已抽走</span>
          <span className="tabular-nums">
            {r.drawnPercent.toFixed(0)}% · 剩 {r.remaining} 抽
          </span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-navy-foreground/15"
          role="progressbar"
          aria-label="已抽走比例"
          aria-valuenow={Math.round(r.drawnPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full rounded-full bg-highlight transition-all" style={{ width: `${r.drawnPercent}%` }} />
        </div>
      </div>
    </article>
  )
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: 'up' | 'down' }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-navy-foreground/60">{label}</dt>
      <dd className={cn('font-bold tabular-nums', tone === 'up' && 'text-highlight', tone === 'down' && 'text-navy-foreground/80')}>{value}</dd>
    </div>
  )
}
