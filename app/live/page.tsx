import type { Metadata } from 'next'
import { LiveBoard } from '@/components/live/live-board'

export const metadata: Metadata = {
  title: '即時 LIVE · chill.gbear 超值卡包追蹤',
  description: '即時查看 chill.gbear 超值卡包剩餘數量、已售號碼及銷售紀錄，揀號預留再 IG DM 付款。',
}

export default function LivePage() {
  return <LiveBoard />
}
