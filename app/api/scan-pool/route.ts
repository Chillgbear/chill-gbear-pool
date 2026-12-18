import { NextResponse } from 'next/server'

export const maxDuration = 60

const MODELS = [
  process.env.OPENROUTER_MODEL,
  'qwen/qwen2.5-vl-72b-instruct:free',
  'google/gemma-3-27b-it:free',
  'meta-llama/llama-3.2-11b-vision-instruct:free',
].filter((m): m is string => Boolean(m))

const MAX_IMAGE_CHARS = 6_000_000

const SYSTEM_PROMPT = `You are a precision vision analyst for a Hong Kong trading-card shop (chill.gbear 抽之啤). You read photos/screenshots of "抽池" card pools (mystery pack / lottery-style card pools) and extract 100% accurate numbers.

Follow these 5 steps strictly:

STEP 1 — VERBATIM TEXT & NUMBER SCAN:
Read every Traditional Chinese, Simplified Chinese, English, and Japanese text string in the image (titles, price tags, prize tiers, footnotes, handwritten marks). Never guess digits that are unreadable.

STEP 2 — TOTAL vs. REMAINING vs. SOLD (GRID SELF-CHECK):
- Distinguish 總數/全池/共/全XX賞 (total packs) from 剩餘/尚餘/餘 (remaining) from 已售/已抽/售出 (sold).
- If a numbered grid is visible (e.g., 01–100 or 01–138), count the exact number of crossed-out/marked slots (sold) and unmarked slots (remaining).
- Verify: total - sold = remaining. If poster text and grid count conflict, trust the grid count and note why.

STEP 3 — SINGLE-DRAW PRICE (HK$):
- Extract the price of ONE single draw/pack in HK$ (每抽 / 每包 / 1抽).
- If bundle pricing is shown (e.g., "$580/1包, $1150/2包, $1680/3包"), ALWAYS use the single-pack price (580). Ignore bundle totals.

STEP 4 — PRIZES & MARKET VALUES:
List every distinct prize: A賞, B賞, C賞, D賞, 尾賞 / Last One, SP賞, named cards (include set code, card number, and rarity like SAR, SR, AR, UR), sealed boxes, and guaranteed/保底 tiers.
For each prize:
- "name": concise label incl. tier + card/item name + grade, e.g. "A賞 Pikachu ex SAR 132/106 PSA 10".
- "remaining": exact remaining count in the pool. If marked 已出 / 已抽 / SOLD / crossed out, MUST be 0.
- "rawPriceHKD": realistic current HK$ market value of the RAW (ungraded NM) card on SNKRDUNK / HK market.
- "psa10PriceHKD": realistic HK$ market value of a PSA 10 copy. For sealed boxes or non-graded items, set rawPriceHKD and psa10PriceHKD equal.

STEP 5 — STRICT JSON OUTPUT ONLY:
Return ONLY valid JSON (no markdown fences, no commentary outside JSON):
{"total": number|null, "remaining": number|null, "sold": number|null, "pricePerDraw": number|null, "prizes": [{"name": string, "remaining": number, "rawPriceHKD": number, "psa10PriceHKD": number}], "notes": string}
Use null for anything truly unreadable. All prices are integers in HK$. "notes" must be a concise Traditional Chinese (Cantonese) audit summary explaining how total/remaining draws and prices were verified.`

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
  const fenced = text.match(/```(?:json)?\s*([\s\(\S\)]*?)```/)
  const candidate = fenced ? fenced[1] : text
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start === -1 || end <= start) throw new Error('no json found')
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

  let lastError = 'AI 識別失敗，請稍後再試或手動填表'

  for (const model of MODELS) {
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
          model,
          temperature: 0.0,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            {
              role: 'user',
              content: [
                { type: 'text', text: '請嚴格按步驟核對所有文字與號碼格，只輸出純 JSON，不要加任何解釋。' },
                { type: 'image_url', image_url: { url: image } },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(45_000),
      })

      if (!res.ok) {
        const detail = await res.text().catch(() => '')
        console.error(`[scan-pool] ${model} failed:`, res.status, detail.slice(0, 300))
        if (res.status === 401) {
          return NextResponse.json({ error: 'OPENROUTER_API_KEY 無效，請檢查 Vercel 設定' }, { status: 401 })
        }
        if (res.status === 404 && detail.includes('data policy')) {
          return NextResponse.json(
            { error: '請先到 OpenRouter Privacy 設定開啟「Enable free endpoints」再試' },
            { status: 502 },
          )
        }
        lastError = res.status === 429 ? 'AI 免費額度繁忙，正在切換備用模型...' : `模型回應錯誤 (${res.status})`
        continue
      }

      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
      const content = data.choices?.[0]?.message?.content ?? ''
      const result = sanitize(extractJson(content))
      return NextResponse.json({ result, model })
    } catch (error) {
      console.error(`[scan-pool] ${model} exception:`, error)
      lastError = 'AI 回覆超時或無法解讀，請換張清晰啲嘅圖再試'
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 })
}
