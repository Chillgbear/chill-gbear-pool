import { NextResponse } from 'next/server'

export const maxDuration = 60

const MODEL = process.env.OPENROUTER_MODEL || 'qwen/qwen2.5-vl-72b-instruct:free'
const MAX_IMAGE_CHARS = 6_000_000

const SYSTEM_PROMPT = `You are a meticulous vision analyst for a Hong Kong trading-card shop (chill.gbear 抽之啤). You read photos/screenshots of "抽池" card pools (mystery pack / lottery-style card pools) and extract structured numbers.

Think step by step INTERNALLY before answering. Follow these steps in order:

STEP 1 — READ ALL TEXT FIRST.
Carefully read every piece of Traditional Chinese, Simplified Chinese, English and Japanese text in the image (titles, price tags, prize lists, footnotes, handwritten marks) before outputting any number. Do not guess digits you cannot see.

STEP 2 — TOTAL vs REMAINING vs SOLD.
Distinguish 總數/全池/共 (total packs) from 剩餘/尚餘/餘 (remaining) from 已售/已抽/售出 (sold).
If a numbered grid is visible (e.g. 01–100 or 01–138), the grid size is the total. Count EXACTLY the slots that are crossed out, stamped, coloured or marked as sold, and the unmarked slots that remain. Verify: total − sold = remaining. If text and grid disagree, trust the grid count.

STEP 3 — SINGLE-DRAW PRICE.
Extract the price of ONE draw/pack in HK$ (每抽 / 每包 / 1抽). If bundle pricing is shown (e.g. $580/1包, $1150/2包, $1680/3包) use the single-pack price (580). Ignore bundle totals.

STEP 4 — PRIZES.
List every distinct prize: A賞, B賞, C賞…, 尾賞 / Last One, named cards (include set code and rarity such as SAR, SR, AR, UR if visible), sealed boxes, and the guaranteed/保底 tier.
For each prize:
- "name": concise name incl. tier label and card name, e.g. "A賞 Pikachu ex SAR 132/106 PSA10".
- "remaining": how many are still in the pool. If marked 已出 / 已抽 / SOLD / crossed out, set 0. If the quantity is unknown assume 1 (or the stated count for a guaranteed tier).
- "rawPriceHKD": realistic current HK$ market value of the RAW (ungraded, near-mint) card, based on typical SNKRDUNK / Hong Kong market pricing.
- "psa10PriceHKD": realistic HK$ market value of a PSA 10 copy. If the prize itself is already a PSA 10 slab, rawPriceHKD should still be the raw-card estimate and psa10PriceHKD the slab value. For sealed boxes or non-card prizes, use the same value for both.

STEP 5 — OUTPUT.
Return ONLY one JSON object, no markdown, no commentary, matching exactly:
{"total": number|null, "remaining": number|null, "sold": number|null, "pricePerDraw": number|null, "prizes": [{"name": string, "remaining": number, "rawPriceHKD": number, "psa10PriceHKD": number}], "notes": string}
Use null for anything you truly cannot determine. All prices are integers in HK$. "notes" is a short Traditional Chinese (Cantonese) remark on anything uncertain.`

type ScanPrize = { name: string; remaining: number; rawPriceHKD: number; psa10PriceHKD: number }
type ScanResult = {
  total: number | null
  remaining: number | null
  sold: number | null
  pricePerDraw: number | null
  prizes: ScanPrize[]
  notes: string
}

function toInt(value: unknown, max: number): number | null {
  const n = typeof value === 'string' ? Number(value.replace(/[^\d.]/g, '')) : Number(value)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.min(max, Math.round(n))
}

function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const candidate = fenced ? fenced[1] : text
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start === -1 || end <= start) throw new Error('no json')
  return JSON.parse(candidate.slice(start, end + 1))
}

function sanitize(input: unknown): ScanResult {
  const obj = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const prizesIn = Array.isArray(obj.prizes) ? obj.prizes.slice(0, 40) : []
  const prizes: ScanPrize[] = prizesIn
    .map((p) => {
      const row = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>
      return {
        name: String(row.name ?? '').slice(0, 120).trim(),
        remaining: toInt(row.remaining, 10_000) ?? 0,
        rawPriceHKD: toInt(row.rawPriceHKD, 10_000_000) ?? 0,
        psa10PriceHKD: toInt(row.psa10PriceHKD, 10_000_000) ?? 0,
      }
    })
    .filter((p) => p.name.length > 0)

  let total = toInt(obj.total, 100_000)
  let remaining = toInt(obj.remaining, 100_000)
  const sold = toInt(obj.sold, 100_000)
  if (total !== null && sold !== null && remaining === null) remaining = Math.max(0, total - sold)
  if (remaining !== null && sold !== null && total === null) total = remaining + sold
  if (total !== null && remaining !== null && remaining > total) remaining = total

  return {
    total,
    remaining,
    sold,
    pricePerDraw: toInt(obj.pricePerDraw, 1_000_000),
    prizes,
    notes: String(obj.notes ?? '').slice(0, 400),
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: '未設定 OPENROUTER_API_KEY，暫時用唔到 AI 識別，請手動填表。' }, { status: 503 })
  }

  let image: string
  try {
    const body = (await request.json()) as { image?: unknown }
    image = typeof body.image === 'string' ? body.image : ''
  } catch {
    return NextResponse.json({ error: '請求格式錯誤' }, { status: 400 })
  }

  if (!/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(image)) {
    return NextResponse.json({ error: '只支援 PNG / JPG / WEBP 圖片' }, { status: 400 })
  }
  if (image.length > MAX_IMAGE_CHARS) {
    return NextResponse.json({ error: '圖片太大，請裁剪後再試（上限約 4MB）' }, { status: 413 })
  }

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://chillgbear.vercel.app',
        'X-Title': 'chill.gbear Pool Check',
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: '請按步驟分析呢張抽池圖，只輸出 JSON。' },
              { type: 'image_url', image_url: { url: image, detail: 'high' } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(55_000),
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.error('[scan-pool] OpenRouter error', res.status, detail.slice(0, 500))
      const message = res.status === 429 ? 'AI 免費額度暫時用晒，請稍後再試' : 'AI 識別失敗，請稍後再試或手動填表'
      return NextResponse.json({ error: message }, { status: 502 })
    }

    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
    const content = data.choices?.[0]?.message?.content ?? ''
    const result = sanitize(extractJson(content))
    return NextResponse.json({ result, model: MODEL })
  } catch (error) {
    console.error('[scan-pool] failed', error)
    return NextResponse.json({ error: 'AI 回覆無法解讀，請換張清晰啲嘅圖再試' }, { status: 502 })
  }
}
