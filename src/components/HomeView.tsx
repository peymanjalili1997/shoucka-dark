import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flower2,
  Gem,
  Gift,
  Heart,
  LayoutGrid,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Headset,
  Truck,
  Instagram,
  ExternalLink,
  BadgePercent,
  RotateCcw,
} from 'lucide-react';
import type { Article, Product, ProductCategory } from '../utils/storeLogic';
import { formatToman, toPersianDigits } from '../utils/storeLogic';
import { HERO_IMAGE, IMG } from '../data/catalog';
import { STORE_INFO } from '../data/storeInfo';
import { ArticleVisual, ProductVisual } from './ProductVisual';
import type { AppPage } from './HeaderAndMobileNav';

interface HomeViewProps {
  products: Product[];
  articles: Article[];
  wishlistIds: string[];
  onNavigate: (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string; articleId?: string }
  ) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const HERO_SLIDES = [
  {
    id: 'slide-natural-stones',
    kicker: 'طراحی و تولید اختصاصی برند شوکا',
    title: 'استایل شما، با امضای طبیعت',
    subtitle: 'کلکسیون دستبندهای سنگ طبیعی کریزوکولا، لاجورد، چشم ببر و صدف درخشان با بسته‌بندی فاخر',
    specs: [
      { icon: Gem, label: 'سنگ‌های طبیعی' },
      { icon: Sparkles, label: 'طراحی دست‌ساز' },
      { icon: ShieldCheck, label: 'اصالت تضمین‌شده' },
      { icon: Gift, label: 'جعبه کادویی فاخر' },
    ],
    cta: 'مشاهده و خرید',
    targetPage: 'shop' as const,
    targetCategory: 'bracelets' as ProductCategory,
    image: HERO_IMAGE,
    alt: 'دستبندهای سنگ طبیعی کریزوکولا، لاجورد و چشم ببر شوکا',
  },
  {
    id: 'slide-pearl-energy',
    kicker: 'انرژی مروارید و ظرافت طلایی',
    title: 'انگشتر، گوشواره و مدال‌های گل',
    subtitle: 'همنشینی مروارید آب شیرین، میناکاری دست‌ساز و آبکاری طلای ۱۸ عیار رنگ ثابت',
    specs: [
      { icon: Crown, label: 'مروارید طبیعی' },
      { icon: Flower2, label: 'فرم‌های گیاهی' },
      { icon: ShieldCheck, label: 'ضدحساسیت' },
      { icon: Truck, label: 'ارسال بیمه‌شده' },
    ],
    cta: 'بررسی کلکسیون مروارید',
    targetPage: 'product' as const,
    targetProductId: 'sh-rg-01',
    image: IMG.heroPearls,
    alt: 'انگشتر گل مارپیچ، گوشواره مروارید و گردنبند شوکا',
  },
  {
    id: 'slide-mens-stone',
    kicker: 'کالکشن فاخر آقایان شوکا',
    title: 'ابسیدین دونه برفی و عقیق کلسدونی',
    subtitle: 'ترکیب وقار سنگ‌های معدنی تیره با قفل‌های برس‌خورده مات طلایی و نقره‌ای',
    specs: [
      { icon: Gem, label: 'ابسیدین و حدید' },
      { icon: ShieldCheck, label: '۷ روز ضمانت عودت' },
      { icon: Gift, label: 'مناسب هدیه خاص' },
      { icon: Truck, label: 'پیک رایگان بالای ۳م' },
    ],
    cta: 'مشاهده دستبند مردانه',
    targetPage: 'product' as const,
    targetProductId: 'sh-br-10',
    image: IMG.chalcedony,
    alt: 'دستبند مردانه عقیق کلسدونی شوکا',
  },
];

const FAQ_ITEMS = [
  {
    q: 'آیا تمامی سنگ‌های به‌کاررفته در محصولات شوکا طبیعی هستند؟',
    a: 'بله؛ کلیه زیورآلات شوکا با سنگ‌های قیمتی و نیمه‌قیمتی طبیعی، صدف و مروارید آب شیرین انتخاب‌شده تولید و همراه با کارت اصالت و راهنمای نگهداری ارسال می‌شوند.',
  },
  {
    q: 'زمان و هزینه ارسال سفارش‌ها در تهران و سایر شهرها چقدر است؟',
    a: 'برای سفارش‌های بالای ۳ میلیون تومان ارسال با پیک اختصاصی تهران و پست پیشتاز ویژه به سراسر کشور کاملاً رایگان است. مرسوله‌های تهران همان روز کاری و سایر شهرها ظرف ۱ تا ۴ روز کاری تحویل می‌شوند.',
  },
  {
    q: 'از چه روش‌هایی می‌توانم پرداخت خود را انجام دهم؟',
    a: 'امکان پرداخت آنلاین امن با درگاه بانکی شاپرک و همچنین پرداخت در محل برای پیک اختصاصی تهران و تحویل حضوری در دفتر یوسف‌آباد فراهم است.',
  },
  {
    q: 'قوانین تعویض سایز و ضمانت بازگشت وجه چگونه است؟',
    a: 'مطابق با قوانین عودت شوکا، تا ۷ روز پس از تحویل کالا امکان هماهنگی تعویض سایز یا بازگشت کامل وجه از طریق پشتیبانی و پنل کاربری وجود دارد.',
  },
  {
    q: 'چگونه از زیورآلات سنگی و مرواریدی خود مراقبت کنیم؟',
    a: 'پیشنهاد می‌کنیم زیورآلات را از تماس مستقیم با عطر، الکل و مواد شوینده دور نگه دارید، پس از استفاده با دستمال نخی خشک کنید و به‌صورت جداگانه در جعبه شوکا نگهداری نمایید.',
  },
];

interface ProductShelfProps {
  id?: string;
  title: string;
  subtitle: string;
  items: Product[];
  wishlistIds: string[];
  badgeMode?: 'discount' | 'default';
  featuredSaleMode?: boolean;
  onViewAll: () => void;
  onNavigate: HomeViewProps['onNavigate'];
  onQuickAdd: HomeViewProps['onQuickAdd'];
  onToggleWishlist: HomeViewProps['onToggleWishlist'];
}

const ProductShelf: React.FC<ProductShelfProps> = ({
  id,
  title,
  subtitle,
  items,
  wishlistIds,
  badgeMode = 'default',
  featuredSaleMode = false,
  onViewAll,
  onNavigate,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const stripRef = useRef<HTMLDivElement>(null);

  const scrollStrip = (direction: 'next' | 'prev') => {
    const el = stripRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.72;
    el.scrollBy({
      left: direction === 'next' ? -step : step,
      behavior: 'smooth',
    });
  };

  if (items.length === 0) return null;

  const content = (
    <>
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2
            className={`text-lg sm:text-xl font-bold ${
              featuredSaleMode ? 'text-white' : 'text-[#F5F2EB]'
            }`}
          >
            {title}
          </h2>
          <p
            className={`text-xs sm:text-sm mt-1 ${
              featuredSaleMode ? 'text-[#F8EBD0]' : 'text-[#A8A092]'
            }`}
          >
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onViewAll}
            className={`hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              featuredSaleMode
                ? 'border-[#FCE7B2]/30 bg-[#161411]/40 hover:bg-[#161411]/65 text-[#FCE7B2]'
                : 'border-[#3D3529] bg-[#161411] hover:border-[#CFA649] text-[#D6D0C4] hover:text-[#DFC27D]'
            }`}
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip('prev')}
            aria-label={`${title} - قبلی`}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              featuredSaleMode
                ? 'border-[#E6C882]/30 bg-[#161411]/90 hover:bg-[#2B2214] text-[#FCE7B2]'
                : 'border-[#3D3529] bg-[#161411] hover:border-[#CFA649] text-[#D6D0C4]'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip('next')}
            aria-label={`${title} - بعدی`}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              featuredSaleMode
                ? 'border-[#E6C882]/30 bg-[#161411]/90 hover:bg-[#2B2214] text-[#FCE7B2]'
                : 'border-[#3D3529] bg-[#161411] hover:border-[#CFA649] text-[#D6D0C4]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-1"
      >
        {featuredSaleMode && (
          <div className="relative overflow-hidden w-[185px] sm:w-[205px] lg:w-[calc((100%-64px)/5)] shrink-0 rounded-2xl bg-gradient-to-b from-[#452D04] via-[#3A2503] to-[#2B1B02] border border-[#E6C882]/35 p-5 flex flex-col items-center justify-between text-center shadow-inner">
            <div className="space-y-2 pt-2">
              <p className="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight text-white">
                فروش ویژه
                <br />
                امروز
              </p>
              <span className="inline-block text-xs font-semibold text-[#FCE7B2]">
                تا ۱۰٪ تخفیف واقعی
              </span>
            </div>

            <div className="my-4 relative flex items-center justify-center">
              <span className="w-24 h-24 rounded-full bg-[#7A510D] border border-[#E6C882]/55 flex flex-col items-center justify-center shadow-sm">
                <BadgePercent className="w-11 h-11 text-[#FCE7B2]" strokeWidth={1.75} />
                <span className="text-[11px] font-bold text-white mt-0.5 tabular-nums">
                  ٪ تخفیف
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={onViewAll}
              className="w-full h-10 rounded-xl bg-[#FCE7B2] hover:bg-[#F5D68A] text-[#2B1B02] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <span>مشاهده همه</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {items.map((product) => {
          const isWish = wishlistIds.includes(product.id);
          const discountPercent =
            product.oldPrice && product.oldPrice > product.price
              ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
              : 0;

          return (
            <article
              key={product.id}
              className={`group w-[210px] sm:w-[230px] lg:w-[calc((100%-64px)/5)] shrink-0 flex flex-col ${
                featuredSaleMode
                  ? 'rounded-2xl bg-[#161411] p-2.5 border border-[#E6C882]/25 shadow-md'
                  : ''
              }`}
            >
              {/* Crisp Square White Product Frame */}
              <div
                className={`relative aspect-square rounded-2xl bg-[#161411] overflow-hidden ${
                  featuredSaleMode
                    ? 'p-1'
                    : 'border border-[#2E2921] group-hover:border-[#D4B475] transition-colors p-2.5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('product', { productId: product.id })}
                  className="w-full h-full rounded-xl overflow-hidden block cursor-pointer bg-[#1D1A16]"
                  aria-label={`مشاهده ${product.name}`}
                >
                  <ProductVisual
                    visualType={product.visualType}
                    image={product.image}
                    alt={product.name}
                    className="group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </button>

                {discountPercent > 0 && (badgeMode === 'discount' || discountPercent >= 5) && (
                  <span className="absolute top-4 right-4 px-2 py-0.5 rounded-md bg-[#0E0D0B]/90 border border-[#CFA649]/50 text-[#FCE7B2] text-[10px] font-bold tabular-nums pointer-events-none">
                    {toPersianDigits(discountPercent)}٪ تخفیف
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={
                    isWish
                      ? `حذف ${product.name} از علاقه‌مندی‌ها`
                      : `افزودن ${product.name} به علاقه‌مندی‌ها`
                  }
                  className={`absolute top-4 left-4 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isWish
                      ? 'bg-[#CFA649] border-[#CFA649] text-[#0E0D0B]'
                      : 'bg-[#161411]/85 border-[#3D3529] text-[#A8A092] hover:text-[#DFC27D]'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" fill={isWish ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Unboxed Minimal Product Copy */}
              <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5 px-0.5">
                <div>
                  <p className="text-[11px] text-[#A8A092] truncate">
                    {product.categoryLabel} · {product.brand}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('product', { productId: product.id })}
                    className="mt-1 text-right block w-full cursor-pointer"
                  >
                    <h3 className="text-xs sm:text-[13px] font-semibold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors line-clamp-2 leading-snug min-h-[36px]">
                      {product.name}
                    </h3>
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-[#F5F2EB] tabular-nums">
                      {formatToman(product.price)}
                    </p>
                    {product.oldPrice && (
                      <p className="text-[11px] text-[#8A8275] line-through tabular-nums">
                        {toPersianDigits(product.oldPrice.toLocaleString('en-US'))}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickAdd(product)}
                    disabled={product.stock <= 0}
                    className="w-full h-9 rounded-xl border border-[#3D3529] bg-[#1D1A16] hover:bg-[#CFA649] hover:text-[#0E0D0B] hover:border-[#CFA649] text-[#DFC27D] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>افزودن به سبد</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );

  if (featuredSaleMode) {
    return (
      <section id={id} className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="rounded-3xl bg-gradient-to-l from-[#5C3D08] via-[#8C6416] to-[#4A3005] p-4 sm:p-6 border border-[#E6C882]/25 shadow-[0_20px_44px_-22px_rgba(0,0,0,0.75)]">
          {content}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className="max-w-7xl mx-auto px-4 md:px-6">
      {content}
    </section>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  articles,
  wishlistIds,
  onNavigate,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroDirection, setHeroDirection] = useState<'next' | 'prev'>('next');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const goToSlide = (nextIdx: number, direction: 'next' | 'prev') => {
    setHeroDirection(direction);
    setHeroIndex((nextIdx + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroDirection('next');
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIndex];

  const specialOfferProducts = products.filter(
    (p) => Boolean(p.oldPrice && p.oldPrice > p.price)
  );
  const newestProducts = [...products]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 12);
  const braceletProducts = products.filter((p) => p.category === 'bracelets');
  const priorityJewelryIds = ['sh-rg-01', 'sh-er-01', 'sh-nk-01', 'sh-rg-04', 'sh-bc-01', 'sh-rg-03'];
  const jewelryPool = products.filter(
    (p) =>
      p.category === 'rings' ||
      p.category === 'earrings' ||
      p.category === 'necklaces' ||
      p.category === 'brooches'
  );
  const pearlAndGoldProducts = [
    ...priorityJewelryIds
      .map((id) => jewelryPool.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p)),
    ...jewelryPool.filter((p) => !priorityJewelryIds.includes(p.id)),
  ].slice(0, 12);
  const giftAndHairProducts = products
    .filter((p) => p.category === 'sets' || p.category === 'hair')
    .slice(0, 12);

  const categoryTiles: {
    id: ProductCategory;
    title: string;
    subtitle: string;
    visualType: Product['visualType'];
    image: string;
  }[] = [
    {
      id: 'rings',
      title: 'انگشترهای فاخر',
      subtitle: 'Gold & Pearl',
      visualType: 'image',
      image: IMG.ringFlower,
    },
    {
      id: 'earrings',
      title: 'گوشواره‌های مروارید',
      subtitle: 'Natural Drop',
      visualType: 'image',
      image: IMG.earringsPearl,
    },
    {
      id: 'necklaces',
      title: 'گردنبند و مدال',
      subtitle: 'Enamel & Stone',
      visualType: 'image',
      image: IMG.necklaceStone,
    },
    {
      id: 'brooches',
      title: 'سنجاق سینه',
      subtitle: 'Floral Collection',
      visualType: 'image',
      image: IMG.broochFloral,
    },
  ];

  const trustMarkers = [
    {
      icon: <RotateCcw className="w-5 h-5 text-[#CFA649]" strokeWidth={1.75} />,
      title: 'ضمانت بازگشت وجه',
      desc: 'مطابق با قوانین عودت تا ۷ روز پس از تحویل',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#CFA649]" strokeWidth={1.75} />,
      title: 'درگاه امن بانکی',
      desc: 'خرید آسان و مطمئن با کلیه کارت‌های عضو شتاب',
    },
    {
      icon: <Headset className="w-5 h-5 text-[#CFA649]" strokeWidth={1.75} />,
      title: 'پشتیبانی سریع',
      desc: 'مشاوره انتخاب سنگ و پیگیری سفارش در ۲۴ ساعت شبانه‌روز',
    },
    {
      icon: <BadgeCheck className="w-5 h-5 text-[#CFA649]" strokeWidth={1.75} />,
      title: 'اعتماد کامل و ارسال سریع',
      desc: 'دارای مجوزات رسمی و ارسال به تمام نقاط کشور',
    },
  ];

  const circularCategories: {
    id: ProductCategory | 'all';
    label: string;
    image?: string;
    icon?: React.ReactNode;
  }[] = [
    {
      id: 'bracelets',
      label: 'دستبند سنگی',
      image: IMG.chrysocolla,
    },
    {
      id: 'rings',
      label: 'انگشتر',
      image: IMG.ringFlower,
    },
    {
      id: 'earrings',
      label: 'گوشواره',
      image: IMG.earringsPearl,
    },
    {
      id: 'necklaces',
      label: 'گردنبند',
      image: IMG.necklaceStone,
    },
    {
      id: 'brooches',
      label: 'سنجاق سینه',
      image: IMG.broochFloral,
    },
    {
      id: 'sets',
      label: 'ست و کارت هدیه',
      image: IMG.setMoonlight,
    },
    {
      id: 'hair',
      label: 'کش و گیره مو',
      image: IMG.hairAccessory,
    },
    {
      id: 'all',
      label: 'همه دسته‌ها',
      icon: <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-[#CFA649]" strokeWidth={1.6} />,
    },
  ];

  return (
    <div className="space-y-12 md:space-y-16 pb-10">
      {/* Section 1: Wide Panoramic Rounded Hero Carousel with seamless full-container gradient & calm transition */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pt-5 md:pt-6">
        <div className="relative rounded-3xl overflow-hidden border border-[#2E2921] bg-[#161411]">
          {/* Desktop seamless photo layer (58% left) covered smoothly past its right edge by a hero-level gradient */}
          <div className="hidden lg:block absolute inset-y-0 left-0 w-[58%] z-0 overflow-hidden bg-[#161411]">
            <img
              key={`hero-img-desktop-${currentSlide.id}`}
              src={currentSlide.image}
              alt={currentSlide.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover animate-hero-visual"
            />
          </div>

          {/* Unclipped full-height gradient veil bridging right text surface seamlessly into the left photo */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 right-0 w-[64%] z-[1] pointer-events-none bg-gradient-to-l from-[#161411] from-[68%] via-[#161411]/80 via-[84%] to-transparent"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center min-h-[340px] md:h-[385px]">
            {/* Text & Spec Strip Column */}
            <div
              key={`hero-text-${currentSlide.id}`}
              className={`lg:col-span-6 p-6 sm:p-9 lg:pr-12 lg:pl-6 flex flex-col justify-center space-y-4 ${
                heroDirection === 'next' ? 'animate-hero-text-next' : 'animate-hero-text-prev'
              }`}
            >
              <p className="text-xs font-medium text-[#CFA649]">{currentSlide.kicker}</p>

              <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-[#F5F2EB] leading-tight text-balance">
                {currentSlide.title}
              </h1>

              <p className="text-xs sm:text-sm text-[#B8B0A0] leading-relaxed max-w-md">
                {currentSlide.subtitle}
              </p>

              {/* Clean Minimal Spec Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#D6D0C4]">
                {currentSlide.specs.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <span key={spec.label} className="inline-flex items-center gap-1.5 font-medium">
                      <Icon className="w-3.5 h-3.5 text-[#B88928]" strokeWidth={1.9} />
                      <span>{spec.label}</span>
                    </span>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (currentSlide.targetPage === 'product' && currentSlide.targetProductId) {
                      onNavigate('product', { productId: currentSlide.targetProductId });
                    } else {
                      onNavigate('shop', { category: currentSlide.targetCategory ?? 'all' });
                    }
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] font-bold text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{currentSlide.cta}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D1A16]/90 hover:bg-[#26221C] border border-[#3D3529] text-[#F4F0E8] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  همه محصولات
                </button>
              </div>
            </div>

            {/* Mobile/Tablet Visual Column (Desktop uses unclipped hero-level image + gradient above) */}
            <div className="lg:hidden h-[220px] sm:h-[260px] relative overflow-hidden bg-[#161411]">
              <img
                key={`hero-img-mobile-${currentSlide.id}`}
                src={currentSlide.image}
                alt={currentSlide.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-hero-visual"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 -top-px h-10 bg-gradient-to-b from-[#161411] to-transparent pointer-events-none"
              />
            </div>
          </div>

          {/* Carousel Controls: Prev/Next & Bottom Dots */}
          <button
            type="button"
            onClick={() => goToSlide(heroIndex - 1, 'prev')}
            aria-label="اسلاید قبلی"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#161411]/85 hover:bg-[#26221C] border border-[#3D3529] text-[#F4F0E8] items-center justify-center shadow-xs transition-colors cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => goToSlide(heroIndex + 1, 'next')}
            aria-label="اسلاید بعدی"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#161411]/85 hover:bg-[#26221C] border border-[#3D3529] text-[#F4F0E8] items-center justify-center shadow-xs transition-colors cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#161411]/85 backdrop-blur-xs border border-[#2E2921] z-10"
            role="tablist"
            aria-label="انتخاب اسلاید"
          >
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === heroIndex}
                aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                onClick={() => goToSlide(idx, idx >= heroIndex ? 'next' : 'prev')}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === heroIndex ? 'w-5 bg-[#B88928]' : 'w-2 bg-[#4D4539] hover:bg-[#6E6352]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Circular Clickable Category Boxes Directly Below Hero (8 per row on desktop, 3.5 visible horizontal scroll on mobile) */}
      <section aria-label="دسته‌بندی‌های سریع محصولات" className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-2 md:grid md:grid-cols-8 md:gap-3 lg:gap-4 md:overflow-visible">
          {circularCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate('shop', { category: cat.id })}
              className="group w-[calc((100%-36px)/3.5)] shrink-0 md:w-auto flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B88928] rounded-2xl py-1"
            >
              <span className="w-[74px] h-[74px] sm:w-20 sm:h-20 lg:w-[88px] lg:h-[88px] rounded-full bg-[#161411] border border-[#2E2921] group-hover:border-[#CFA649] group-hover:shadow-[0_12px_28px_-14px_rgba(184,137,40,0.45)] p-1.5 transition-all flex items-center justify-center">
                <span className="w-full h-full rounded-full overflow-hidden bg-[#1D1A16] flex items-center justify-center">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                      {cat.icon}
                    </span>
                  )}
                </span>
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#E6E0D4] group-hover:text-[#DFC27D] transition-colors whitespace-nowrap">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Special Offers Showcase (Discounted Products) Directly Below Categories */}
      <ProductShelf
        id="home-special-offers"
        title="فروش ویژه شوکا"
        subtitle="دستبندها و زیورآلات سنگی منتخب با تخفیف استثنایی"
        items={specialOfferProducts}
        wishlistIds={wishlistIds}
        badgeMode="discount"
        featuredSaleMode
        onViewAll={() => onNavigate('shop')}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      <ProductShelf
        id="home-newest-products"
        title="جدیدترین محصولات"
        subtitle="تازه‌ترین طراحی‌های دست‌ساز شوکا با سنگ‌های طبیعی"
        items={newestProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop')}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'bracelets' })}
            className="group relative h-[165px] sm:h-[195px] rounded-2xl overflow-hidden border border-[#2E2921] bg-gradient-to-l from-[#161411] via-[#1E1A13] to-[#2B2214] text-right flex items-center justify-between cursor-pointer hover:border-[#C89D3C] transition-colors"
          >
            <div className="p-6 sm:p-8 space-y-1.5 z-10 max-w-[62%]">
              <h3 className="text-lg sm:text-2xl font-extrabold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors">
                دستبندهای مردانه فاخر
              </h3>
              <p className="text-xs sm:text-sm text-[#B8B0A0]">
                سنگ حدید، ابسیدین دونه برفی و عقیق کلسدونی
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CFA649] pt-2">
                <span>مشاهده دستبندها</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[42%] h-full overflow-hidden">
              <img
                src={IMG.mensStone}
                alt="دستبندهای مردانه سنگ طبیعی شوکا"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'sets' })}
            className="group relative h-[165px] sm:h-[195px] rounded-2xl overflow-hidden border border-[#2E2921] bg-gradient-to-l from-[#161411] via-[#1D1A16] to-[#2B2214] text-right flex items-center justify-between cursor-pointer hover:border-[#C89D3C] transition-colors"
          >
            <div className="p-6 sm:p-8 space-y-1.5 z-10 max-w-[62%]">
              <h3 className="text-lg sm:text-2xl font-extrabold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors">
                کارت هدیه و ست‌های لوکس
              </h3>
              <p className="text-xs sm:text-sm text-[#B8B0A0]">
                ست‌های سه‌تکه مهتاب و کارت هدیه برنز، نقره‌ای و طلایی
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CFA649] pt-2">
                <span>مشاهده ست‌ها و هدایا</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[42%] h-full overflow-hidden">
              <img
                src={IMG.giftBox}
                alt="جعبه هدیه و کارت هدیه شوکا"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>
        </div>
      </section>

      <ProductShelf
        id="home-bracelets-showcase"
        title="دستبندهای سنگ طبیعی"
        subtitle="منتخب دستبندهای زنانه، مردانه و نوجوان با سنگ‌های اصیل کریزوکولا، لاجورد، چشم ببر و حدید"
        items={braceletProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop', { category: 'bracelets' })}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate('shop', { category: tile.id })}
              className="group rounded-2xl border border-[#2E2921] bg-[#1D1A16] hover:border-[#C89D3C] overflow-hidden text-right transition-all cursor-pointer flex flex-col justify-between h-[195px] sm:h-[215px]"
            >
              <div className="p-4 pb-2 flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors">
                    {tile.title}
                  </h3>
                  <p className="text-[11px] text-[#A8A092] mt-0.5" dir="ltr">
                    {tile.subtitle}
                  </p>
                </div>
                <ChevronLeft className="w-4 h-4 text-[#8A8275] group-hover:text-[#CFA649] shrink-0 mt-1" />
              </div>

              <div className="flex-1 w-full overflow-hidden px-3 pb-3">
                <div className="w-full h-full rounded-xl overflow-hidden bg-[#161411] border border-[#2E2921]">
                  <ProductVisual
                    visualType={tile.visualType}
                    image={tile.image}
                    alt={tile.title}
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <ProductShelf
        id="home-jewelry-showcase"
        title="انگشتر، گوشواره و گردنبند"
        subtitle="درخشش مروارید آب شیرین، میناکاری دست‌ساز و سنجاق سینه‌های گل"
        items={pearlAndGoldProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop', { category: 'rings' })}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="rounded-2xl border border-[#4A3B22] bg-gradient-to-l from-[#161411] via-[#211B11] to-[#2E2312] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#CFA649]">پیشنهاد ویژه همراهان شوکا</p>
            <h3 className="text-base sm:text-xl font-extrabold text-[#F5F2EB]">
              ۱۰٪ تخفیف خرید آنلاین با کد <span dir="ltr" className="text-[#DFC27D]">SHOUCKA10</span> و ارسال رایگان بالای ۳ میلیون
            </h3>
            <p className="text-xs text-[#B8B0A0]">
              قابل اعمال روی تمامی دستبندهای سنگی، انگشتر، گوشواره، ست‌های فاخر و اکسسوری‌های مو در سبد خرید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] font-bold text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>خرید با تخفیف ویژه</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </section>

      <ProductShelf
        id="home-sets-hair-showcase"
        title="ست، کارت هدیه و اکسسوری مو"
        subtitle="انتخاب‌های خاص برای هدیه‌دادن و تکمیل استایل روزمره و رسمی"
        items={giftAndHairProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop', { category: 'sets' })}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'bracelets' })}
            className="group h-[145px] sm:h-[160px] rounded-2xl overflow-hidden border border-[#2E2921] bg-[#161411] hover:border-[#C89D3C] text-right flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="p-5 sm:p-7 space-y-1 max-w-[62%]">
              <p className="text-[11px] font-semibold text-[#CFA649]">کالکشن پاستلی نوجوان</p>
              <h3 className="text-base sm:text-lg font-extrabold text-[#F5F2EB] group-hover:text-[#DFC27D]">
                دستبند مهتاب یاسی و رنگین‌کمانی
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B8B0A0] pt-1">
                <span>مشاهده کالکشن</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[38%] h-full overflow-hidden bg-[#1D1A16]">
              <img
                src={IMG.pastelTeen}
                alt="دستبند نوجوان مهتاب یاسی شوکا"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'sets' })}
            className="group h-[145px] sm:h-[160px] rounded-2xl overflow-hidden border border-[#2E2921] bg-[#161411] hover:border-[#C89D3C] text-right flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="p-5 sm:p-7 space-y-1 max-w-[62%]">
              <p className="text-[11px] font-semibold text-[#CFA649]">درخشش آمتیست و ماه</p>
              <h3 className="text-base sm:text-lg font-extrabold text-[#F5F2EB] group-hover:text-[#DFC27D]">
                ست‌های سه‌تکه فاخر مهتاب بنفش
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B8B0A0] pt-1">
                <span>مشاهده ست‌ها</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[38%] h-full overflow-hidden bg-[#1D1A16]">
              <img
                src={IMG.setMoonlight}
                alt="ست زنانه سه‌تکه مهتاب بنفش شوکا"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>
        </div>
      </section>

      {/* Section 4: Readings & Editorial Articles (خواندنی‌ها) */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#F5F2EB]">خواندنی‌ها</h2>
            <p className="text-xs sm:text-sm text-[#A8A092] mt-1">تازه‌ترین مطالب منتشر شده</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('articles')}
            className="h-10 px-4 rounded-xl border border-[#3D3529] bg-[#161411] hover:border-[#CFA649] text-xs font-medium text-[#D6D0C4] hover:text-[#DFC27D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.slice(0, 4).map((article) => (
            <article
              key={article.id}
              className="group rounded-2xl bg-[#161411] border border-[#2E2921] hover:border-[#D4B475] overflow-hidden transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => onNavigate('article', { articleId: article.id })}
                className="aspect-[16/10] bg-[#1D1A16] overflow-hidden block w-full cursor-pointer"
              >
                <ArticleVisual
                  article={article}
                  className="group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#A8A092]">
                    {article.category} · {article.date}
                  </p>

                  <button
                    type="button"
                    onClick={() => onNavigate('article', { articleId: article.id })}
                    className="mt-1.5 text-right block w-full cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </h3>
                  </button>

                  <p className="text-xs text-[#A8A092] mt-2 line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#2E2921] flex items-center justify-between text-[11px] text-[#A8A092]">
                  <span className="tabular-nums">
                    {article.readTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('article', { articleId: article.id })}
                    className="font-semibold text-[#DFC27D] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>مطالعه</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 5: Minimal FAQ Accordion */}
      <section id="faq-section" className="max-w-7xl mx-auto px-4 md:px-6 scroll-mt-24">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#F5F2EB]">سوالات متداول</h2>
            <p className="text-xs sm:text-sm text-[#A8A092] mt-1">
              پاسخ شفاف به پرسش‌های پرتکرار درباره ارسال، اصالت سنگ‌ها و پرداخت
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="h-10 px-4 rounded-xl border border-[#3D3529] bg-[#161411] hover:border-[#CFA649] text-xs font-medium text-[#D6D0C4] hover:text-[#DFC27D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>همه پرسش‌ها</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#2E2921] bg-[#161411] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full min-h-[54px] px-5 py-3.5 flex items-center justify-between gap-4 text-right text-sm font-semibold text-[#F5F2EB] hover:bg-[#1D1A16] transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#CFA649] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[#B8B0A0] leading-relaxed border-t border-[#2E2921]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Instagram @shoucka.official Follow Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="rounded-3xl border border-[#593548] bg-gradient-to-l from-[#241D11] via-[#281620] to-[#21162B] shadow-[0_14px_34px_-20px_rgba(0,0,0,0.75)] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#DDA948] via-[#D95B7E] to-[#984EC2] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-6px_rgba(217,91,126,0.45)] ring-2 ring-[#161411]/80">
              <Instagram className="w-6 h-6" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#F5F2EB]">
                  اینستاگرام رسمی شوکا
                </h2>
                <span
                  dir="ltr"
                  className="text-xs font-bold text-[#F5B8CE] bg-[#161411]/85 border border-[#6B3E54] px-2.5 py-0.5 rounded-lg"
                >
                  {STORE_INFO.instagramHandle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#B8B0A0] leading-relaxed">
                رونمایی از کالکشن‌های جدید سنگ‌های طبیعی، ایده‌های ست‌کردن و آشنایی نزدیک‌تر با کانی‌ها
              </p>
            </div>
          </div>

          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-l from-[#8A6212] via-[#A33D62] to-[#7A388C] hover:brightness-105 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all shadow-sm"
          >
            <span>مشاهده صفحه اینستاگرام</span>
            <ExternalLink className="w-4 h-4 text-[#F6DF9F]" />
          </a>
        </div>
      </section>

      {/* Section 6: Minimal 4-Column Trust Icons */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-[#2E2921]">
          {trustMarkers.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center p-4 rounded-2xl bg-[#161411]"
            >
              <span className="w-12 h-12 rounded-2xl bg-[#1D1A16] border border-[#5C4928] flex items-center justify-center mb-3">
                {item.icon}
              </span>
              <p className="text-sm font-bold text-[#F5F2EB]">{item.title}</p>
              <p className="text-xs text-[#A8A092] mt-1 leading-relaxed max-w-[220px]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
