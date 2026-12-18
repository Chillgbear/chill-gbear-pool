'use client'

import { createPersistentStore } from './persistent-store'

export type CartItem = { id: string; name: string; priceHKD: number; qty: number }

export const cartStore = createPersistentStore<CartItem[]>('chillgbear:cart:v1', [])

export function addToCart(item: Omit<CartItem, 'qty'>) {
  cartStore.set((prev) => {
    const existing = prev.find((i) => i.id === item.id)
    if (existing) return prev.map((i) => (i.id === item.id ? { ...i, qty: Math.min(i.qty + 1, 10) } : i))
    return [...prev, { ...item, qty: 1 }]
  })
}

export function setCartQty(id: string, qty: number) {
  cartStore.set((prev) =>
    qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, 10) } : i)),
  )
}

export function clearCart() {
  cartStore.set([])
}
