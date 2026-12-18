import { timingSafeEqual } from 'node:crypto'

export async function POST(request: Request) {
  let pin: unknown
  try {
    ;({ pin } = await request.json())
  } catch {
    return Response.json({ ok: false, error: '格式錯誤' }, { status: 400 })
  }
  if (typeof pin !== 'string' || !/^\d{4,12}$/.test(pin)) {
    return Response.json({ ok: false, error: 'PIN 格式錯誤' }, { status: 400 })
  }

  const expected = process.env.ADMIN_PIN || '8888'
  const a = Buffer.from(pin)
  const b = Buffer.from(expected)
  const ok = a.length === b.length && timingSafeEqual(a, b)

  if (!ok) {
    await new Promise((resolve) => setTimeout(resolve, 600))
    return Response.json({ ok: false, error: 'PIN 唔啱' }, { status: 401 })
  }
  return Response.json({ ok: true })
}
