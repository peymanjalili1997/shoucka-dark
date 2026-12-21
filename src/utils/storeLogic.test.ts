import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  calculateEarnedPoints,
  computeUserTier,
  filterAndSortProducts,
  normalizeDigits,
  validateEmail,
  validateIranMobile,
  type CartItem,
  type Product,
} from './storeLogic';
import { resolveAssetPath } from './assetPath';
import { createLocalStoreClient, type StorageLike } from './browserApi';
import { buildProductGallery } from './gallery';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    slug: 'chrysocolla-gold-bracelet',
    name: 'دستبند زنانه سنگ طبیعی کریزوکولا طلاکوب',
    brand: 'کالکشن کلاسیک شوکا',
    category: 'bracelets',
    categoryLabel: 'دستبند سنگ طبیعی',
    price: 3_450_000,
    warranty: 'ضمانت اصالت سنگ طبیعی شوکا',
    stock: 9,
    rating: 4.9,
    reviewCount: 28,
    image: '/src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg',
    visualType: 'image',
    shortDesc: 'سنگ طبیعی کریزوکولا با خرجکار آبکاری طلا',
    description: 'توضیحات',
    highlights: ['سنگ طبیعی کریزوکولا'],
    colors: [{ name: 'فیروزه‌ای سبز', hex: '#2F8F83' }],
    specs: [{ label: 'سنگ اصلی', value: 'کریزوکولا' }],
    featured: true,
  },
  {
    id: 'p2',
    slug: 'floral-gold-ring',
    name: 'انگشتر طلایی گل‌بهار فری‌سایز',
    brand: 'کالکشن طلایی شوکا',
    category: 'rings',
    categoryLabel: 'انگشتر',
    price: 1_280_000,
    warranty: 'ضمانت اصالت و کیفیت آبکاری',
    stock: 0,
    rating: 4.7,
    reviewCount: 15,
    image: '/src/assets/images/prod_ring_gold_flower_1797853755791.jpg',
    visualType: 'image',
    shortDesc: 'طراحی ظریف با قالب فری‌سایز قابل تنظیم',
    description: 'توضیحات',
    highlights: ['فری‌سایز قابل تنظیم'],
    colors: [{ name: 'طلایی گرم', hex: '#C8A96A' }],
    specs: [{ label: 'سایز', value: 'فری‌سایز' }],
    featured: false,
  },
  {
    id: 'p3',
    slug: 'moonlight-three-piece-set',
    name: 'ست سه‌تیکه مهتاب مروارید و سنگ طبیعی',
    brand: 'کالکشن فاخر شوکا',
    category: 'sets',
    categoryLabel: 'ست و نیم‌ست',
    price: 6_800_000,
    warranty: 'ضمانت اصالت سنگ و مروارید پرورشی',
    stock: 5,
    rating: 4.9,
    reviewCount: 19,
    image: '/src/assets/images/prod_set_moonlight_1797853757065.jpg',
    visualType: 'image',
    shortDesc: 'ست کامل گردنبند، دستبند و گوشواره با جعبه هدیه',
    description: 'توضیحات',
    highlights: ['بسته‌بندی هدیه فاخر'],
    colors: [{ name: 'سفید مرواریدی', hex: '#F3EFE6' }],
    specs: [{ label: 'اقلام ست', value: '۳ تیکه' }],
    featured: true,
  },
];

test('normalizeDigits converts Persian and Arabic numerals to ASCII', () => {
  assert.equal(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeDigits('٠٩١٢٣٤٥٦٧٨٩'), '09123456789');
});

test('validateIranMobile accepts standard 09xxxxxxxxx in Persian or ASCII', () => {
  assert.equal(validateIranMobile('09123456789'), true);
  assert.equal(validateIranMobile('۰۹۳۵۱۲۳۴۵۶۷'), true);
  assert.equal(validateIranMobile('091234'), false);
  assert.equal(validateIranMobile('08123456789'), false);
});

test('validateEmail validates standard emails', () => {
  assert.equal(validateEmail('negar@shoucka.com'), true);
  assert.equal(validateEmail('invalid-email'), false);
});

test('calculateCartSummary computes subtotal, SHOUCKA10 promo discount, and shipping thresholds', () => {
  const smallCart: CartItem[] = [
    {
      productId: 'p2',
      name: 'انگشتر گل‌بهار',
      price: 1_280_000,
      image: '',
      visualType: 'image',
      colorName: 'طلایی گرم',
      quantity: 1,
    },
  ];
  const smallSummary = calculateCartSummary(smallCart);
  assert.equal(smallSummary.itemCount, 1);
  assert.equal(smallSummary.subtotal, 1_280_000);
  assert.equal(smallSummary.shippingCost, 75_000);
  assert.equal(smallSummary.total, 1_355_000);

  const promoSummary = calculateCartSummary(smallCart, 'shoucka10');
  assert.equal(promoSummary.promoApplied, true);
  assert.equal(promoSummary.discount, 128_000);
  assert.equal(promoSummary.total, 1_227_000);

  const freeShippingCart: CartItem[] = [
    {
      productId: 'p3',
      name: 'ست سه‌تیکه مهتاب',
      price: 6_800_000,
      image: '',
      visualType: 'image',
      colorName: 'سفید مرواریدی',
      quantity: 1,
    },
  ];
  const freeSummary = calculateCartSummary(freeShippingCart);
  assert.equal(freeSummary.shippingCost, 0);
  assert.equal(freeSummary.total, 6_800_000);

  const pickupSmall = calculateCartSummary(smallCart, '', 'pickup-tehran');
  assert.equal(pickupSmall.shippingCost, 0);
  assert.equal(pickupSmall.total, 1_280_000);

  const tipaxSmall = calculateCartSummary(smallCart, '', 'tipax');
  assert.equal(tipaxSmall.shippingCost, 95_000);
  assert.equal(tipaxSmall.total, 1_375_000);

  const tipaxFreeTier = calculateCartSummary(freeShippingCart, '', 'tipax');
  assert.equal(tipaxFreeTier.shippingCost, 55_000);
  assert.equal(tipaxFreeTier.total, 6_855_000);
});

test('filterAndSortProducts filters by category, stock, query, collections and price ranges', () => {
  const braceletsOnly = filterAndSortProducts(sampleProducts, { category: 'bracelets' });
  assert.equal(braceletsOnly.length, 1);
  assert.equal(braceletsOnly[0].id, 'p1');

  const inStockAsc = filterAndSortProducts(sampleProducts, {
    onlyInStock: true,
    sort: 'price-asc',
  });
  assert.deepEqual(
    inStockAsc.map((p) => p.id),
    ['p1', 'p3']
  );

  const searchChrysocolla = filterAndSortProducts(sampleProducts, { query: 'کریزوکولا' });
  assert.equal(searchChrysocolla.length, 1);
  assert.equal(searchChrysocolla[0].id, 'p1');

  const multiBrandUnder2m = filterAndSortProducts(sampleProducts, {
    brands: ['کالکشن طلایی شوکا', 'کالکشن فاخر شوکا'],
    priceRange: 'under-2m',
  });
  assert.equal(multiBrandUnder2m.length, 1);
  assert.equal(multiBrandUnder2m[0].id, 'p2');
});

test('loyalty points and tier computation behave deterministically', () => {
  assert.equal(calculateEarnedPoints(20_000_000), 80);
  assert.equal(computeUserTier(100), 'نقره‌ای');
  assert.equal(computeUserTier(500), 'طلایی');
  assert.equal(computeUserTier(1500), 'پلاتینیوم');
});

test('resolveAssetPath strips leading slash for local subpath hosting', () => {
  assert.equal(
    resolveAssetPath('/src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg'),
    'src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg'
  );
  assert.equal(
    resolveAssetPath('/src/assets/images/hero_shoucka_stones_1797853726019.jpg'),
    'src/assets/images/hero_shoucka_stones_1797853726019.jpg'
  );
  assert.equal(
    resolveAssetPath('src/assets/images/hero_shoucka_stones_1797853726019.jpg'),
    'src/assets/images/hero_shoucka_stones_1797853726019.jpg'
  );
});

test('createLocalStoreClient persists auth, orders, reviews, comments, search and contact in browser storage', () => {
  const store = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => {
      store.delete(k);
    },
  };

  const client = createLocalStoreClient(mockStorage);

  const demo = client.demoLogin();
  assert.ok(demo.token);
  assert.equal(demo.user?.name, 'نگار تهرانی');

  const registered = client.register({
    name: 'سارا احمدی',
    phone: '۰۹۳۵۹۸۷۶۵۴۳',
    email: 'sara@example.com',
    password: 'secret123',
  });
  assert.ok(registered.token);
  assert.equal(registered.user?.phone, '09359876543');

  const freshClientAfterReload = createLocalStoreClient(mockStorage);
  assert.equal(freshClientAfterReload.getMe(registered.token!)?.email, 'sara@example.com');

  const reviewRes = freshClientAfterReload.submitReview(
    registered.token!,
    'sh-br-01',
    { author: 'سارا', rating: 5, comment: 'کیفیت سنگ و بسته‌بندی هدیه فوق‌العاده بود.' }
  );
  assert.ok(reviewRes.reviews && reviewRes.reviews.length >= 1);
  assert.equal(reviewRes.reviews[0].verified, true);

  const commentRes = freshClientAfterReload.submitArticleComment(
    registered.token!,
    'art-unakite',
    { author: 'سارا', comment: 'مقاله یوناکیت خیلی آموزنده بود.' }
  );
  assert.ok(commentRes.comments && commentRes.comments[0].author === 'سارا');

  const orderRes = freshClientAfterReload.placeOrder(registered.token!, {
    items: [
      {
        productId: 'sh-br-01',
        name: 'دستبند زنانه سنگ طبیعی کریزوکولا',
        price: 3_450_000,
        image: 'src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg',
        visualType: 'image',
        colorName: 'فیروزه‌ای سبز',
        quantity: 1,
      },
    ],
    promoCode: '',
    paymentMethod: 'online',
    shippingMethod: 'express-tehran',
    deliveryDateLabel: 'امروز',
    deliveryTimeSlot: 'عصر',
    address: {
      recipient: 'سارا احمدی',
      phone: '09123456789',
      city: 'تهران',
      street: 'یوسف‌آباد، خیابان اسدآبادی',
    },
  });
  assert.ok(orderRes.order?.code.startsWith('SH-1405-'));
  assert.ok((orderRes.user?.orders.length ?? 0) === 1);

  const searchRes = freshClientAfterReload.searchProducts('کریزوکولا');
  assert.ok(searchRes.total >= 1);

  const contactRes = freshClientAfterReload.submitContactMessage({
    name: 'مینا',
    phone: '09129998877',
    subject: 'سفارش هدیه سازمانی',
    message: 'سلام، برای سفارش هدیه سازمانی پیام می‌دهم.',
  });
  assert.ok(contactRes.id?.startsWith('cnt_'));
});

test('buildProductGallery builds deduplicated multi-image slides starting with main product visual', () => {
  const slides = buildProductGallery(sampleProducts[0]);
  assert.equal(slides.length, 4);
  assert.equal(slides[0].image, 'src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg');
  const uniqueImages = new Set(slides.map((s) => s.image));
  assert.equal(uniqueImages.size, slides.length);
});
