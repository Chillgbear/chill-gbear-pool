export const IG_HANDLE = 'chill.gbear'
export const IG_PROFILE_URL = `https://www.instagram.com/${IG_HANDLE}/`
export const IG_DM_URL = `https://ig.me/m/${IG_HANDLE}`

export type ProductBadge = '現貨' | '原盒有膜' | 'PSA 10'

export type Product = {
  id: string
  name: string
  nameEn: string
  game: 'Pokémon' | 'Digimon' | 'One Piece'
  priceHKD: number
  badges: ProductBadge[]
  image: string
  note: string
}

export const products: Product[] = [
  {
    id: 'pkm-sv-box',
    name: '日版 蒼空烈流 原盒',
    nameEn: 'Pokémon Booster Box (JP)',
    game: 'Pokémon',
    priceHKD: 880,
    badges: ['現貨', '原盒有膜'],
    image: '/images/product-box.png',
    note: '30 包裝，原盒有膜',
  },
  {
    id: 'pkm-pikachu-psa10',
    name: '比卡超 ex SAR',
    nameEn: 'Pikachu ex SAR · PSA 10',
    game: 'Pokémon',
    priceHKD: 3280,
    badges: ['PSA 10'],
    image: '/images/product-slab.png',
    note: 'PSA 鑑定 10 分，殼身無花',
  },
  {
    id: 'op-zoro-alt',
    name: '索隆 平行異畫',
    nameEn: 'Roronoa Zoro Alt Art',
    game: 'One Piece',
    priceHKD: 1180,
    badges: ['現貨'],
    image: '/images/product-raw.png',
    note: '裸卡 NM，店主已檢驗白邊',
  },
  {
    id: 'pkm-charizard-psa10',
    name: '噴火龍 25 周年',
    nameEn: 'Charizard 25th · PSA 10',
    game: 'Pokémon',
    priceHKD: 2680,
    badges: ['PSA 10'],
    image: '/images/product-slab.png',
    note: '25th Anniversary，PSA 10',
  },
  {
    id: 'dgm-box',
    name: 'Digimon 日版 BT 原盒',
    nameEn: 'Digimon Booster Box (JP)',
    game: 'Digimon',
    priceHKD: 620,
    badges: ['現貨', '原盒有膜'],
    image: '/images/product-box.png',
    note: '24 包裝，原盒有膜',
  },
  {
    id: 'op-luffy-sr',
    name: '路飛 SR 漫畫背景',
    nameEn: 'Monkey D. Luffy SR',
    game: 'One Piece',
    priceHKD: 560,
    badges: ['現貨'],
    image: '/images/product-raw.png',
    note: '裸卡 NM，附卡套卡磚',
  },
]

export type Booth = {
  id: string
  district: string
  mall: string
  detail: string
  code: string
}

export const booths: Booth[] = [
  {
    id: 'la-case',
    district: '旺角',
    mall: '信和中心 1樓',
    detail: 'La caSe 格仔 24A & 25A',
    code: 'La Case',
  },
  {
    id: 'ktg18',
    district: '觀塘',
    mall: '觀塘廣場 地下',
    detail: '格格掂 KTG18 · LA4 & LB4',
    code: 'KTG18',
  },
]

export function formatHKD(value: number) {
  if (!Number.isFinite(value)) return 'HK$0'
  return `HK$${Math.round(value).toLocaleString('en-HK')}`
}
