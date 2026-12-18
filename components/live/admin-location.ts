'use client'

import { createPersistentStore } from '@/lib/persistent-store'
import type { SaleLocation } from '@/lib/live-store'

export const adminLocationStore = createPersistentStore<SaleLocation>('chillgbear:admin-location', 'La Case')
