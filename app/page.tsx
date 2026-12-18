import { HomeHero } from '@/components/home/home-hero'
import { TrustPillars } from '@/components/home/trust-pillars'
import { ProductGrid } from '@/components/home/product-grid'
import { BoothCards } from '@/components/home/booth-cards'

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <TrustPillars />
      <ProductGrid />
      <BoothCards />
    </>
  )
}
