export type ProductCategory =
  | 'bracelets'
  | 'rings'
  | 'earrings'
  | 'necklaces'
  | 'brooches'
  | 'sets'
  | 'hair';

export type VisualType =
  | 'image'
  | 'bracelet'
  | 'ring'
  | 'earring'
  | 'necklace'
  | 'brooch'
  | 'set'
  | 'hair'
  | 'article-minerals';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  warranty: string;
  stock: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery?: string[];
  visualType: VisualType;
  shortDesc: string;
  description: string;
  highlights: string[];
  colors: ProductColor[];
  storages?: string[];
  specs: ProductSpec[];
  featured?: boolean;
  isSpecialOffer?: boolean;
  badge?: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
  excerpt: string;
  image?: string;
  visualType: VisualType;
  featured?: boolean;
  keyTakeaways: string[];
  sections: ArticleSection[];
  relatedProductIds: string[];
}

export interface ArticleComment {
  id: string;
  author: string;
  date: string;
  comment: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  visualType: VisualType;
  colorName: string;
  storage?: string;
  quantity: number;
}

export interface Address {
  id: string;
  title: string;
  recipient: string;
  phone: string;
  city: string;
  postalCode: string;
  street: string;
  isDefault: boolean;
}

export type OrderStatus = 'processing' | 'shipped' | 'delivered';

export interface Order {
  id: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  address: Address;
  paymentMethod: 'online' | 'cod';
  shippingMethod?: ShippingMethodId;
  shippingMethodLabel?: string;
  deliveryDateLabel?: string;
  deliveryTimeSlot?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  orderCode?: string;
  category: 'warranty' | 'order' | 'technical';
  status: 'open' | 'answered';
  createdAt: string;
  message: string;
  reply?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  nationalCode?: string;
  clubPoints: number;
  tier: 'نقره‌ای' | 'طلایی' | 'پلاتینیوم';
  wishlistIds: string[];
  addresses: Address[];
  orders: Order[];
  tickets: SupportTicket[];
  notificationsEnabled: boolean;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';
export type PriceRangeFilter = 'all' | 'under-2m' | '2m-5m' | 'over-5m';

export interface ProductFilterOptions {
  category?: ProductCategory | 'all';
  brand?: string;
  brands?: string[];
  priceRange?: PriceRangeFilter;
  query?: string;
  sort?: SortOption;
  onlyInStock?: boolean;
}

export const FREE_SHIPPING_THRESHOLD = 3_000_000;
export const STANDARD_SHIPPING_COST = 65_000;

export type ShippingMethodId = 'express-tehran' | 'pishtaz' | 'tipax' | 'pickup-tehran';

export interface ShippingMethodOption {
  id: ShippingMethodId;
  label: string;
  subtitle: string;
  description: string;
  eta: string;
  etaText: string;
  baseCost: number;
  freeOverThreshold: boolean;
  allowsCod: boolean;
}

export const SHIPPING_METHODS: ShippingMethodOption[] = [
  {
    id: 'express-tehran',
    label: 'پیک اختصاصی تهران',
    subtitle: 'تحویل همان روز با بسته‌بندی کادویی محافظت‌شده',
    description: 'تحویل سریع درب منزل در مناطق ۲۲گانه تهران با جعبه کادویی محافظت‌شده و روبان طلایی شوکا.',
    eta: '۲ تا ۴ ساعت در تهران',
    etaText: 'تحویل همان روز (۲ تا ۴ ساعت در تهران)',
    baseCost: 75_000,
    freeOverThreshold: true,
    allowsCod: true,
  },
  {
    id: 'pishtaz',
    label: 'پست پیشتاز بیمه‌شده',
    subtitle: 'پوشش کامل خسارت تا سقف ارزش مرسوله به سراسر کشور',
    description: 'ارسال بیمه‌شده به تمامی شهرهای ایران با کد رهگیری پستی و بسته‌بندی ایمن ویژه زیورآلات.',
    eta: '۲ تا ۴ روز کاری',
    etaText: '۲ تا ۴ روز کاری به سراسر کشور',
    baseCost: STANDARD_SHIPPING_COST,
    freeOverThreshold: true,
    allowsCod: false,
  },
  {
    id: 'tipax',
    label: 'ارسال سریع تیپاکس',
    subtitle: 'تحویل درب منزل با بسته‌بندی ایمن ویژه زیورآلات',
    description: 'ارسال اکسپرس از طریق شبکه تیپاکس با پوشش بیمه خسارت برای بسته‌های هدیه.',
    eta: '۱ تا ۳ روز کاری',
    etaText: '۱ تا ۳ روز کاری (سراسری)',
    baseCost: 95_000,
    freeOverThreshold: false,
    allowsCod: false,
  },
  {
    id: 'pickup-tehran',
    label: 'تحویل حضوری در دفتر یوسف‌آباد تهران',
    subtitle: 'خیابان اسدآبادی، کوچه هفتم، پلاک ۲۷، واحد ۱۰',
    description: 'مراجعه حضوری به دفتر مرکزی شوکا در یوسف‌آباد تهران جهت بررسی نزدیک سنگ و تحویل سفارش.',
    eta: 'شنبه تا چهارشنبه · ۸ تا ۱۷',
    etaText: 'شنبه تا چهارشنبه · ۸ تا ۱۷',
    baseCost: 0,
    freeOverThreshold: false,
    allowsCod: true,
  },
];

export const DELIVERY_DAYS = [
  { id: 'today', label: 'امروز', sub: 'تحویل سریع' },
  { id: 'tomorrow', label: 'فردا', sub: 'روز کاری' },
  { id: 'day-after', label: 'پس‌فردا', sub: 'روز کاری' },
  { id: 'next-slot', label: 'اولین روز کاری', sub: 'شنبه تا چهارشنبه' },
];

export const DELIVERY_WINDOWS = [
  { id: 'morning', label: 'نوبت صبح', range: '۹:۰۰ تا ۱۳:۰۰' },
  { id: 'afternoon', label: 'نوبت عصر', range: '۱۳:۰۰ تا ۱۷:۰۰' },
  { id: 'express', label: 'هماهنگی تلفنی', range: 'زمان دلخواه' },
];

export const DELIVERY_TIME_WINDOWS = DELIVERY_WINDOWS;

export function normalizeDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

export function toPersianDigits(input: string | number): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  return String(input).replace(/\d/g, (d) => persian[Number(d)]);
}

export function formatToman(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  const withCommas = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return `${toPersianDigits(withCommas)} تومان`;
}

export function validateIranMobile(phone: string): boolean {
  const normalized = normalizeDigits(phone).replace(/\s|-/g, '');
  return /^09\d{9}$/.test(normalized);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function calculateShippingCost(
  subtotal: number,
  shippingMethod: ShippingMethodId = 'express-tehran',
  freeThreshold: number = FREE_SHIPPING_THRESHOLD
): number {
  if (subtotal <= 0) return 0;
  const methodConfig =
    SHIPPING_METHODS.find((m) => m.id === shippingMethod) ?? SHIPPING_METHODS[0];
  if (methodConfig.id === 'pickup-tehran') {
    return 0;
  }
  if (methodConfig.id === 'tipax') {
    return subtotal >= freeThreshold ? 55_000 : methodConfig.baseCost;
  }
  if (methodConfig.freeOverThreshold && subtotal >= freeThreshold) {
    return 0;
  }
  return methodConfig.baseCost;
}

export function calculateCartSummary(
  items: CartItem[],
  promoCode?: string,
  shippingMethod: ShippingMethodId = 'express-tehran'
) {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );

  const normalizedPromo = (promoCode ?? '').trim().toUpperCase();
  const promoApplied = normalizedPromo === 'SHOUCKA10' && subtotal > 0;
  const discount = promoApplied ? Math.min(Math.round(subtotal * 0.1), 1_500_000) : 0;

  const methodConfig =
    SHIPPING_METHODS.find((m) => m.id === shippingMethod) ?? SHIPPING_METHODS[0];

  const shippingCost = calculateShippingCost(subtotal, methodConfig.id, FREE_SHIPPING_THRESHOLD);

  const total = Math.max(0, subtotal - discount + shippingCost);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    discount,
    shippingCost,
    shippingMethod: methodConfig.id,
    shippingMethodLabel: methodConfig.label,
    total,
    promoApplied,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping,
  };
}

export function calculateEarnedPoints(total: number): number {
  if (total <= 0) return 0;
  return Math.max(10, Math.round(total / 250_000));
}

export function computeUserTier(points: number): 'نقره‌ای' | 'طلایی' | 'پلاتینیوم' {
  if (points >= 1200) return 'پلاتینیوم';
  if (points >= 400) return 'طلایی';
  return 'نقره‌ای';
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const normalizedQuery = normalizeDigits(query);

  const filtered = products.filter((p) => {
    if (options.category && options.category !== 'all' && p.category !== options.category) {
      return false;
    }
    if (options.brands && options.brands.length > 0 && !options.brands.includes(p.brand)) {
      return false;
    } else if (options.brand && options.brand !== 'all' && p.brand !== options.brand) {
      return false;
    }
    if (options.priceRange === 'under-2m' && p.price >= 2_000_000) {
      return false;
    }
    if (
      options.priceRange === '2m-5m' &&
      (p.price < 2_000_000 || p.price > 5_000_000)
    ) {
      return false;
    }
    if (options.priceRange === 'over-5m' && p.price <= 5_000_000) {
      return false;
    }
    if (options.onlyInStock && p.stock <= 0) {
      return false;
    }
    if (query) {
      const hay = `${p.name} ${p.brand} ${p.categoryLabel} ${p.shortDesc} ${p.description}`.toLowerCase();
      const hayNorm = normalizeDigits(hay);
      if (!hay.includes(query) && !hayNorm.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  const copy = [...filtered];
  switch (options.sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'discount':
      return copy.sort((a, b) => {
        const discA = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
        const discB = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
        return discB - discA;
      });
    case 'featured':
    default:
      return copy.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }
}
