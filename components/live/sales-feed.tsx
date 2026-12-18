import type { LivePool } from '@/lib/live-store'

export function SalesFeed({ pool }: { pool: LivePool }) {
  const recent = [...pool.sales].reverse().slice(0, 5)
  return (
    <div className="flex flex-col gap-2">
      <p className="eyebrow">最新售出紀錄 · LIVE SALES FEED</p>
      {recent.length === 0 ? (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">暫時未有紀錄，售出之後會即時喺度顯示。</p>
      ) : (
        <ul className="flex flex-col gap-1 rounded-lg bg-muted px-3 py-2 text-xs">
          {recent.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2">
              <span className="tabular-nums">#{s.numbers.map((n) => String(n).padStart(2, '0')).join(', #')}</span>
              <span className="flex items-center gap-2 text-muted-foreground">
                {s.hit && <span className="rounded-full bg-highlight px-2 text-[10px] font-bold text-highlight-foreground">HIT</span>}
                {s.location} ·{' '}
                {new Date(s.at).toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
