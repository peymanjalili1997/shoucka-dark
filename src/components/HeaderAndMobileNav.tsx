import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  CircleDot,
  Crown,
  Filter,
  Flower2,
  Gem,
  Gift,
  Grid2X2,
  HelpCircle,
  Home,
  Info,
  LayoutGrid,
  Loader2,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
  Instagram,
} from 'lucide-react';
import type { Product, ProductCategory, UserProfile } from '../utils/storeLogic';
import { formatToman, toPersianDigits } from '../utils/storeLogic';
import { PRODUCTS } from '../data/catalog';
import { STORE_INFO } from '../data/storeInfo';
import { storeApi } from '../utils/browserApi';
import { ProductVisual } from './ProductVisual';
import { ShouckaLogo } from './ShouckaLogo';

export type AppPage =
  | 'home'
  | 'shop'
  | 'product'
  | 'articles'
  | 'article'
  | 'about'
  | 'contact'
  | 'faq'
  | 'cart'
  | 'checkout'
  | 'thank-you'
  | 'dashboard';

interface HeaderAndMobileNavProps {
  currentPage: AppPage;
  cartCount: number;
  user: UserProfile | null;
  searchQuery: string;
  mobileMenuOpen: boolean;
  shopFiltersOpen?: boolean;
  onToggleShopFilters?: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onToggleMobileMenu: (open: boolean) => void;
  onNavigate: (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string }
  ) => void;
  onOpenCart: () => void;
}

interface MegaCategoryConfig {
  id: ProductCategory | 'all';
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  groups: {
    heading: string;
    links: { label: string; category: ProductCategory | 'all'; productId?: string }[];
  }[];
  featuredProductId: string;
}

const MEGA_CATEGORIES: MegaCategoryConfig[] = [
  {
    id: 'all',
    label: 'همه محصولات فروشگاه',
    subtitle: 'مشاهده کامل ویترین شوکا',
    icon: <LayoutGrid className="w-4 h-4" />,
    featuredProductId: 'sh-br-01',
    groups: [
      {
        heading: 'دستبند و زیورآلات سنگی',
        links: [
          { label: 'دستبند کریزوکولا و آویز گل', category: 'bracelets', productId: 'sh-br-01' },
          { label: 'دستبند لاجورد و صدف طبیعی', category: 'bracelets', productId: 'sh-br-04' },
          { label: 'دستبند مردانه حدید نبض جسارت', category: 'bracelets', productId: 'sh-br-08' },
          { label: 'همه دستبندهای سنگ طبیعی', category: 'bracelets' },
        ],
      },
      {
        heading: 'مروارید، ست و هدیه',
        links: [
          { label: 'انگشتر گل مارپیچ و مروارید', category: 'rings', productId: 'sh-rg-01' },
          { label: 'گوشواره آویز مروارید طبیعی', category: 'earrings', productId: 'sh-er-01' },
          { label: 'ست سه‌تکه مهتاب بنفش', category: 'sets', productId: 'sh-st-01' },
          { label: 'کارت هدیه فاخر شوکا', category: 'sets', productId: 'sh-st-03' },
        ],
      },
    ],
  },
  {
    id: 'bracelets',
    label: 'دستبند سنگ طبیعی',
    subtitle: 'زنانه، مردانه و نوجوان',
    icon: <Gem className="w-4 h-4" />,
    featuredProductId: 'sh-br-01',
    groups: [
      {
        heading: 'کالکشن‌های زنانه و نوجوان',
        links: [
          { label: 'کریزوکولا و آویز طرح گل', category: 'bracelets', productId: 'sh-br-01' },
          { label: 'لاجورد و صدف طبیعی', category: 'bracelets', productId: 'sh-br-04' },
          { label: 'چشم ببر و سنگ خورشید', category: 'bracelets', productId: 'sh-br-05' },
          { label: 'نوجوان مدل مهتاب یاسی', category: 'bracelets', productId: 'sh-br-11' },
        ],
      },
      {
        heading: 'کالکشن فاخر مردانه',
        links: [
          { label: 'سنگ حدید مدل نبض جسارت', category: 'bracelets', productId: 'sh-br-08' },
          { label: 'ابسیدین دونه برفی قوت استواری', category: 'bracelets', productId: 'sh-br-09' },
          { label: 'عقیق کلسدونی نگهبان سخاوت', category: 'bracelets', productId: 'sh-br-10' },
        ],
      },
    ],
  },
  {
    id: 'rings',
    label: 'انگشتر',
    subtitle: 'طراحی مجسمه‌ای و سنگ طبیعی',
    icon: <CircleDot className="w-4 h-4" />,
    featuredProductId: 'sh-rg-01',
    groups: [
      {
        heading: 'مدل‌های برگزیده انگشتر',
        links: [
          { label: 'انگشتر گل مارپیچ و مروارید', category: 'rings', productId: 'sh-rg-01' },
          { label: 'انگشتر مینیمال مروارید و برگ', category: 'rings', productId: 'sh-rg-02' },
          { label: 'انگشتر سنگ چشم ببر کلاسیک', category: 'rings', productId: 'sh-rg-03' },
        ],
      },
      {
        heading: 'نگین‌های خاص',
        links: [
          { label: 'آمتیست و سنگ ماه', category: 'rings', productId: 'sh-rg-04' },
          { label: 'مدل‌های فری‌سایز قابل تنظیم', category: 'rings' },
        ],
      },
    ],
  },
  {
    id: 'earrings',
    label: 'گوشواره',
    subtitle: 'مروارید طبیعی و سبک',
    icon: <Sparkles className="w-4 h-4" />,
    featuredProductId: 'sh-er-01',
    groups: [
      {
        heading: 'سبک‌های گوشواره شوکا',
        links: [
          { label: 'گوشواره آویز مروارید و گره طلایی', category: 'earrings', productId: 'sh-er-01' },
          { label: 'گوشواره مینی مروارید روزمره', category: 'earrings', productId: 'sh-er-02' },
        ],
      },
      {
        heading: 'ویژه مهمانی و هدیه',
        links: [
          { label: 'گوشواره لاکچری آمتیست و ماه', category: 'earrings', productId: 'sh-er-03' },
          { label: 'گوشواره صدف و کریستال طلایی', category: 'earrings', productId: 'sh-er-04' },
        ],
      },
    ],
  },
  {
    id: 'necklaces',
    label: 'گردنبند و مدال',
    subtitle: 'میناکاری دستی و سنگ‌های قیمتی',
    icon: <Crown className="w-4 h-4" />,
    featuredProductId: 'sh-nk-01',
    groups: [
      {
        heading: 'مدال‌های محبوب شوکا',
        links: [
          { label: 'مدال گل میناکاری و مروارید', category: 'necklaces', productId: 'sh-nk-01' },
          { label: 'گردنبند ظریف لاجورد و طلایی', category: 'necklaces', productId: 'sh-nk-02' },
        ],
      },
      {
        heading: 'انتخاب بر اساس سنگ',
        links: [
          { label: 'مدال سنگ ماه و آمتیست', category: 'necklaces', productId: 'sh-nk-03' },
          { label: 'گردنبند چشم ببر طبیعی', category: 'necklaces', productId: 'sh-nk-04' },
        ],
      },
    ],
  },
  {
    id: 'brooches',
    label: 'سنجاق سینه',
    subtitle: 'گل‌های مرواریدی و شاخه‌برگ',
    icon: <Flower2 className="w-4 h-4" />,
    featuredProductId: 'sh-brch-01',
    groups: [
      {
        heading: 'سنجاق سینه‌های فاخر',
        links: [
          { label: 'طرح شاخه گل و مروارید', category: 'brooches', productId: 'sh-brch-01' },
          { label: 'مینیمال برگ و کریزوکولا', category: 'brooches', productId: 'sh-brch-02' },
          { label: 'کلکسیونی مروارید باروک', category: 'brooches', productId: 'sh-brch-03' },
        ],
      },
    ],
  },
  {
    id: 'sets',
    label: 'ست و کارت هدیه',
    subtitle: 'ست‌های سه‌تکه و هدایای فاخر',
    icon: <Gift className="w-4 h-4" />,
    featuredProductId: 'sh-st-01',
    groups: [
      {
        heading: 'ست‌های سه‌تکه لوکس',
        links: [
          { label: 'ست سه‌تکه مهتاب بنفش', category: 'sets', productId: 'sh-st-01' },
          { label: 'ست سه‌تکه مهتاب دریایی', category: 'sets', productId: 'sh-st-02' },
        ],
      },
      {
        heading: 'کارت هدیه شوکا',
        links: [
          { label: 'کارت هدیه برنز (۵ میلیون)', category: 'sets', productId: 'sh-st-03' },
          { label: 'کارت هدیه نقره‌ای (۱۰ میلیون)', category: 'sets', productId: 'sh-st-04' },
          { label: 'کارت هدیه طلایی (۲۰ میلیون)', category: 'sets', productId: 'sh-st-05' },
        ],
      },
    ],
  },
  {
    id: 'hair',
    label: 'کش و گیره مو',
    subtitle: 'اکسسوری مو مرواریدی و طلایی',
    icon: <Sparkles className="w-4 h-4" />,
    featuredProductId: 'sh-hr-01',
    groups: [
      {
        heading: 'اکسسوری‌های مو',
        links: [
          { label: 'ست گیره و کش مو مرواریدی', category: 'hair', productId: 'sh-hr-01' },
          { label: 'کش مو دکمه‌ای با نگین صدف', category: 'hair', productId: 'sh-hr-02' },
          { label: 'گیره مو برگ و مروارید طبیعی', category: 'hair', productId: 'sh-hr-03' },
        ],
      },
    ],
  },
];

export const HeaderAndMobileNav: React.FC<HeaderAndMobileNavProps> = ({
  currentPage,
  cartCount,
  user,
  searchQuery,
  mobileMenuOpen,
  shopFiltersOpen = false,
  onToggleShopFilters,
  onSearchChange,
  onSearchSubmit,
  onToggleMobileMenu,
  onNavigate,
  onOpenCart,
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [megaHovered, setMegaHovered] = useState(false);
  const [megaPinned, setMegaPinned] = useState(false);
  const megaMenuOpen = megaPinned || megaHovered;
  const [activeMegaId, setActiveMegaId] = useState<ProductCategory | 'all'>('all');

  // AJAX Live Search states
  const [ajaxOpen, setAjaxOpen] = useState(false);
  const [ajaxLoading, setAjaxLoading] = useState(false);
  const [ajaxResults, setAjaxResults] = useState<Product[]>([]);
  const [ajaxTotal, setAjaxTotal] = useState(0);

  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const closeMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaPinned(false);
    setMegaHovered(false);
  };

  useEffect(() => {
    if (!mobileMenuOpen && !megaMenuOpen && !ajaxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleMobileMenu(false);
        setMegaPinned(false);
        setMegaHovered(false);
        setAjaxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, megaMenuOpen, ajaxOpen, onToggleMobileMenu]);

  useEffect(() => {
    if (!megaMenuOpen && !ajaxOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaPinned(false);
        setMegaHovered(false);
        setAjaxOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [megaMenuOpen, ajaxOpen]);

  // Live AJAX Search Effect (no page reload, fetches /api/products/search?q=... as user types)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setAjaxResults([]);
      setAjaxTotal(0);
      setAjaxLoading(false);
      return;
    }

    const controller = new AbortController();
    setAjaxLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const data = await storeApi.searchProducts(trimmed, controller.signal);
        setAjaxResults(data.results);
        setAjaxTotal(data.total);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setAjaxResults([]);
        }
      } finally {
        setAjaxLoading(false);
      }
    }, 140);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const openMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setAjaxOpen(false);
    setMegaHovered(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setMegaHovered(false);
    }, 150);
  };

  const togglePinMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (megaPinned) {
      closeMegaMenu();
    } else {
      setAjaxOpen(false);
      setMegaPinned(true);
    }
  };

  const activeMegaConfig = useMemo(
    () => MEGA_CATEGORIES.find((c) => c.id === activeMegaId) ?? MEGA_CATEGORIES[0],
    [activeMegaId]
  );

  const featuredMegaProduct: Product = useMemo(
    () => PRODUCTS.find((p) => p.id === activeMegaConfig.featuredProductId) ?? PRODUCTS[0],
    [activeMegaConfig]
  );

  const handleSearchSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setAjaxOpen(false);
    setMobileSearchOpen(false);
    closeMegaMenu();
    onSearchSubmit(searchQuery);
  };

  const handleSelectAjaxProduct = (productId: string) => {
    setAjaxOpen(false);
    setMobileSearchOpen(false);
    closeMegaMenu();
    onNavigate('product', { productId });
  };

  const handleMegaNavigate = (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string }
  ) => {
    closeMegaMenu();
    setAjaxOpen(false);
    onNavigate(page, opts);
  };

  const drawerCategories: {
    id: ProductCategory | 'all';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'all', label: 'همه محصولات فروشگاه', icon: <Grid2X2 className="w-4 h-4" /> },
    { id: 'bracelets', label: 'دستبند سنگ طبیعی', icon: <Gem className="w-4 h-4" /> },
    { id: 'rings', label: 'انگشتر', icon: <CircleDot className="w-4 h-4" /> },
    { id: 'earrings', label: 'گوشواره', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'necklaces', label: 'گردنبند و مدال', icon: <Crown className="w-4 h-4" /> },
    { id: 'brooches', label: 'سنجاق سینه', icon: <Flower2 className="w-4 h-4" /> },
    { id: 'sets', label: 'ست و کارت هدیه', icon: <Gift className="w-4 h-4" /> },
    { id: 'hair', label: 'کش و گیره مو', icon: <Sparkles className="w-4 h-4" /> },
  ];

  const renderAjaxResultsPanel = () => {
    if (!searchQuery.trim()) return null;
    return (
      <div
        role="region"
        aria-label="نتایج زنده جستجو"
        className="absolute inset-x-0 top-full mt-2 z-50 bg-[#161411] border border-[#3D3529] rounded-2xl shadow-[0_24px_56px_-14px_rgba(0,0,0,0.75)] overflow-hidden animate-sheet-up"
      >
        {ajaxLoading ? (
          <div className="p-5 flex items-center justify-center gap-2 text-xs text-[#A8A092]">
            <Loader2 className="w-4 h-4 animate-spin text-[#CFA649]" />
            <span>در حال جستجوی زنده محصولات...</span>
          </div>
        ) : ajaxResults.length === 0 ? (
          <div className="p-5 text-center space-y-1">
            <p className="text-xs font-semibold text-[#F4F0E8]">
              محصولی با عبارت «{searchQuery}» یافت نشد.
            </p>
            <p className="text-[11px] text-[#A8A092]">
              نام سنگ (مثلاً کریزوکولا، چشم ببر، لاجورد، مروارید) یا دسته را امتحان کنید.
            </p>
          </div>
        ) : (
          <div>
            <div className="px-4 py-2.5 bg-[#1D1A16] border-b border-[#2E2921] flex items-center justify-between text-[11px] text-[#A8A092]">
              <span>نتایج زنده جستجو</span>
              <span className="tabular-nums font-semibold text-[#DFC27D]">
                {toPersianDigits(ajaxTotal)} محصول پیدا شد
              </span>
            </div>
            <ul className="divide-y divide-[#2E2921] max-h-[340px] overflow-y-auto">
              {ajaxResults.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectAjaxProduct(p.id)}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#1D1A16] transition-colors text-right cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-xl overflow-hidden bg-[#1D1A16] border border-[#2E2921] shrink-0">
                      <ProductVisual
                        visualType={p.visualType}
                        image={p.image}
                        alt={p.name}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs sm:text-sm font-semibold text-[#F4F0E8] truncate">
                        {p.name}
                      </span>
                      <span className="block text-[11px] text-[#A8A092] mt-0.5">
                        {p.categoryLabel} · {p.brand}
                      </span>
                    </span>
                    <span className="text-xs font-bold text-[#DFC27D] tabular-nums shrink-0">
                      {formatToman(p.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setAjaxOpen(false);
                setMobileSearchOpen(false);
                onSearchSubmit(searchQuery);
              }}
              className="w-full py-3 px-4 bg-[#1D1A16] hover:bg-[#2B2214] border-t border-[#2E2921] text-xs font-semibold text-[#DFC27D] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>مشاهده همه نتایج در آرشیو فروشگاه</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 bg-[#161411]/95 backdrop-blur-md border-b border-[#2E2921]">
        {/* Desktop Minimal Two-Row Header + Professional Full-Width Mega Menu */}
        <div className="hidden md:block relative">
          {/* Upper Row: Brand — Centered Live AJAX Search — Phone & Cart */}
          <div className="max-w-7xl mx-auto px-6 h-[72px] flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => handleMegaNavigate('home')}
              className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#CFA649] rounded-xl py-1"
            >
              <ShouckaLogo />
            </button>

            <form onSubmit={handleSearchSubmitForm} className="flex-1 max-w-md mx-auto relative">
              <label htmlFor="desktop-header-search" className="sr-only">
                جستجوی زنده در محصولات
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#A8A092] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="desktop-header-search"
                  type="search"
                  autoComplete="off"
                  value={searchQuery}
                  onFocus={() => setAjaxOpen(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setAjaxOpen(true);
                  }}
                  placeholder="جستجوی آنی در دستبند، سنگ طبیعی، مروارید..."
                  className="w-full h-11 pr-10 pl-4 rounded-xl bg-[#1D1A16] hover:bg-[#26221C] focus:bg-[#0E0D0B] border border-[#2E2921] focus:border-[#CFA649] text-sm text-[#F4F0E8] placeholder:text-[#8A8275] transition-colors focus:outline-none"
                />
              </div>

              {ajaxOpen && renderAjaxResultsPanel()}
            </form>

            <div className="flex items-center gap-4 shrink-0">
              <a
                href={`tel:${STORE_INFO.phoneLandlineRaw}`}
                className="flex items-center gap-2 text-xs font-medium text-[#D6D0C4] hover:text-[#DFC27D] whitespace-nowrap transition-colors"
              >
                <Phone className="w-4 h-4 text-[#CFA649]" strokeWidth={1.9} />
                <span dir="ltr" className="tabular-nums">
                  {STORE_INFO.phoneLandlineDisplay}
                </span>
              </a>

              <span className="h-5 w-px bg-[#3D3529]" aria-hidden="true" />

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`سبد خرید (${toPersianDigits(cartCount)} کالا)`}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-[#F4F0E8] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                    ? 'border-[#CFA649] bg-[#2B2214]'
                    : 'border-[#2E2921] bg-[#1D1A16] hover:border-[#CFA649]'
                }`}
              >
                <span className="text-right">
                  <span className="block font-semibold text-[#F4F0E8]">سبد خرید</span>
                  <span className="block text-[11px] text-[#DFC27D] tabular-nums">
                    {cartCount > 0 ? `${toPersianDigits(cartCount)} کالا` : 'خالی'}
                  </span>
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#161411] border border-[#3D3529] flex items-center justify-center relative">
                  <ShoppingBag className="w-4 h-4 text-[#DFC27D]" strokeWidth={1.9} />
                </span>
              </button>
            </div>
          </div>

          {/* Lower Navigation Row with Mega Menu Trigger & Standalone Pages */}
          <div className="border-t border-[#2E2921]">
            <div className="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between gap-6">
              <nav aria-label="منوی اصلی" className="flex items-center gap-6 lg:gap-7 text-xs sm:text-sm font-medium text-[#A8A092]">
                <div
                  onMouseEnter={openMegaMenu}
                  onMouseLeave={scheduleCloseMegaMenu}
                  className="relative h-12 flex items-center"
                >
                  <button
                    type="button"
                    aria-expanded={megaMenuOpen}
                    aria-controls="desktop-mega-menu"
                    onClick={togglePinMegaMenu}
                    className={`inline-flex items-center gap-2 py-2 pl-3 border-l border-[#2E2921] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      megaMenuOpen
                        ? 'text-[#DFC27D] font-semibold'
                        : 'text-[#F4F0E8] hover:text-[#DFC27D] font-semibold'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4 text-[#CFA649]" strokeWidth={2} />
                    <span>دسته‌بندی محصولات</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#A8A092] transition-transform duration-200 ${
                        megaMenuOpen ? 'rotate-180 text-[#DFC27D]' : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('home')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'home' ? 'text-[#DFC27D] font-semibold' : 'hover:text-[#F4F0E8]'
                  }`}
                >
                  خانه
                  {currentPage === 'home' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#CFA649] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('shop')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'shop' || currentPage === 'product'
                      ? 'text-[#DFC27D] font-semibold'
                      : 'hover:text-[#F4F0E8]'
                  }`}
                >
                  محصولات
                  {(currentPage === 'shop' || currentPage === 'product') && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#CFA649] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('articles')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'articles' || currentPage === 'article'
                      ? 'text-[#DFC27D] font-semibold'
                      : 'hover:text-[#F4F0E8]'
                  }`}
                >
                  راهنما و مقالات
                  {(currentPage === 'articles' || currentPage === 'article') && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#CFA649] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('faq')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'faq' ? 'text-[#DFC27D] font-semibold' : 'hover:text-[#F4F0E8]'
                  }`}
                >
                  سوالات متداول
                  {currentPage === 'faq' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#CFA649] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('about')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'about' ? 'text-[#DFC27D] font-semibold' : 'hover:text-[#F4F0E8]'
                  }`}
                >
                  درباره ما
                  {currentPage === 'about' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#CFA649] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('contact')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'contact' ? 'text-[#DFC27D] font-semibold' : 'hover:text-[#F4F0E8]'
                  }`}
                >
                  تماس با ما
                  {currentPage === 'contact' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#CFA649] rounded-full" />
                  )}
                </button>
              </nav>

              <button
                type="button"
                onClick={() => handleMegaNavigate('dashboard')}
                className={`inline-flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'dashboard'
                    ? 'text-[#DFC27D] font-semibold'
                    : 'text-[#D6D0C4] hover:text-[#DFC27D]'
                }`}
              >
                <User className="w-4 h-4 text-[#CFA649]" strokeWidth={1.9} />
                <span>{user ? `${user.name} · پنل کاربری` : 'ورود | ثبت‌نام'}</span>
              </button>
            </div>
          </div>

          {/* Professional Full-Width Minimal Mega Menu Panel */}
          {megaMenuOpen && (
            <div
              id="desktop-mega-menu"
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMegaMenu}
              className="absolute inset-x-0 top-full z-50 px-6 animate-sheet-up"
            >
              <div className="max-w-7xl mx-auto bg-[#161411] border border-[#3D3529] border-t-0 rounded-b-3xl shadow-[0_32px_68px_-18px_rgba(0,0,0,0.8)] overflow-hidden">
                <div className="grid grid-cols-12 min-h-[340px]">
                  <div className="col-span-3 bg-[#1D1A16] border-l border-[#2E2921] p-4 space-y-1">
                    <p className="px-3 pb-2 text-[11px] font-medium text-[#A8A092]">
                      دسته‌بندی‌های فروشگاه
                    </p>
                    {MEGA_CATEGORIES.map((cat) => {
                      const isActive = cat.id === activeMegaId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setActiveMegaId(cat.id)}
                          onFocus={() => setActiveMegaId(cat.id)}
                          onClick={() => handleMegaNavigate('shop', { category: cat.id })}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-right transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#2B2214] border border-[#CFA649]/60 text-[#DFC27D]'
                              : 'border border-transparent text-[#D6D0C4] hover:bg-[#26221C] hover:text-[#F4F0E8]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isActive
                                  ? 'bg-[#CFA649] text-[#0E0D0B]'
                                  : 'bg-[#161411] border border-[#2E2921] text-[#DFC27D]'
                              }`}
                            >
                              {cat.icon}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-bold truncate">{cat.label}</span>
                              <span className="block text-[10px] text-[#A8A092] truncate mt-0.5">
                                {cat.subtitle}
                              </span>
                            </span>
                          </span>
                          <ChevronLeft
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActive ? 'text-[#DFC27D]' : 'text-[#8A8275]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="col-span-5 p-6 flex flex-col justify-between bg-[#161411]">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-[#2E2921] pb-3">
                        <div>
                          <h3 className="text-base font-extrabold text-[#F5F2EB]">
                            {activeMegaConfig.label}
                          </h3>
                          <p className="text-xs text-[#A8A092] mt-0.5">{activeMegaConfig.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleMegaNavigate('shop', { category: activeMegaConfig.id })
                          }
                          className="text-xs font-semibold text-[#DFC27D] hover:text-[#FCE7B2] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>مشاهده همه این دسته</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        {activeMegaConfig.groups.map((group) => (
                          <div key={group.heading} className="space-y-2.5">
                            <p className="text-xs font-bold text-[#F4F0E8]">{group.heading}</p>
                            <ul className="space-y-2">
                              {group.links.map((item) => (
                                <li key={item.label}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (item.productId) {
                                        handleMegaNavigate('product', { productId: item.productId });
                                      } else {
                                        handleMegaNavigate('shop', { category: item.category });
                                      }
                                    }}
                                    className="text-xs text-[#C9C1B2] hover:text-[#DFC27D] transition-colors text-right flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <span className="w-1 h-1 rounded-full bg-[#CFA649] shrink-0" />
                                    <span className="leading-relaxed">{item.label}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#2E2921] flex items-center justify-between text-[11px] text-[#A8A092]">
                      <span>تضمین اصالت سنگ‌های طبیعی شوکا + ۷ روز ضمانت بازگشت وجه</span>
                      <button
                        type="button"
                        onClick={() => handleMegaNavigate('shop', { category: 'all' })}
                        className="font-semibold text-[#F4F0E8] hover:text-[#DFC27D] cursor-pointer"
                      >
                        آرشیو کامل فروشگاه
                      </button>
                    </div>
                  </div>

                  <div className="col-span-4 p-6 bg-[#1D1A16] border-r border-[#2E2921] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-[#DFC27D]">
                        پیشنهاد برگزیده این دسته
                      </span>
                      <span className="text-[11px] text-[#A8A092]">{featuredMegaProduct.brand}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleMegaNavigate('product', { productId: featuredMegaProduct.id })
                      }
                      className="group flex-1 rounded-2xl bg-[#161411] border border-[#2E2921] hover:border-[#CFA649] p-4 flex flex-col justify-between text-right transition-colors cursor-pointer"
                    >
                      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#26221C]">
                        <ProductVisual
                          visualType={featuredMegaProduct.visualType}
                          image={featuredMegaProduct.image}
                          alt={featuredMegaProduct.name}
                          className="group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>

                      <div className="pt-3 space-y-1.5">
                        <p className="text-xs sm:text-sm font-bold text-[#F4F0E8] group-hover:text-[#DFC27D] line-clamp-1">
                          {featuredMegaProduct.name}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-bold text-[#F5F2EB] tabular-nums">
                            {formatToman(featuredMegaProduct.price)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#DFC27D] inline-flex items-center gap-1">
                            <span>مشاهده</span>
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile App Top Bar (52px high — compact thumb-ergonomic header) */}
        <div className="flex md:hidden items-center justify-between px-3 h-[52px]">
          <button
            type="button"
            onClick={() => onToggleMobileMenu(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'بستن منوی موبایل' : 'باز کردن منوی موبایل'}
            aria-expanded={mobileMenuOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#F4F0E8] hover:bg-[#1D1A16] active:scale-95 transition-transform cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleMegaNavigate('home')}
            className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#CFA649] rounded-lg"
          >
            <ShouckaLogo compact />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setAjaxOpen(true);
            }}
            aria-label="جستجو در فروشگاه"
            aria-expanded={mobileSearchOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#F4F0E8] hover:bg-[#1D1A16] active:scale-95 transition-transform cursor-pointer"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Inline AJAX Search Strip */}
        {mobileSearchOpen && (
          <form
            onSubmit={handleSearchSubmitForm}
            className="md:hidden px-3 pb-3 pt-1 bg-[#161411] border-t border-[#2E2921] animate-sheet-up relative"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-[#A8A092] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoComplete="off"
                value={searchQuery}
                onFocus={() => setAjaxOpen(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setAjaxOpen(true);
                }}
                placeholder="جستجوی آنی سنگ طبیعی یا زیورآلات..."
                className="w-full h-11 pr-9 pl-20 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-[#F4F0E8] placeholder:text-[#8A8275] focus:outline-none focus:border-[#CFA649]"
              />
              <button
                type="submit"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 h-8 px-3 rounded-lg bg-[#CFA649] text-[#0E0D0B] text-xs font-bold"
              >
                جستجو
              </button>
            </div>

            {ajaxOpen && renderAjaxResultsPanel()}
          </form>
        )}
      </header>

      {/* Animated Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="منوی ناوبری موبایل"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => onToggleMobileMenu(false)}
          />

          <div className="relative w-[84%] max-w-[330px] h-full bg-[#161411] border-l border-[#2E2921] shadow-2xl flex flex-col justify-between overflow-y-auto animate-drawer-rtl">
            <div>
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#2E2921] bg-[#161411]">
                <div className="flex items-center">
                  <ShouckaLogo compact />
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMobileMenu(false)}
                  aria-label="بستن منو"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#A8A092] hover:bg-[#1D1A16] hover:text-[#F4F0E8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('dashboard');
                    onToggleMobileMenu(false);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#1D1A16] border border-[#2E2921] hover:border-[#CFA649] transition-colors text-right"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#26221C] border border-[#3D3529] text-[#DFC27D] flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#F4F0E8]">
                        {user ? user.name : 'ورود / ثبت‌نام'}
                      </p>
                      <p className="text-xs text-[#A8A092] mt-0.5">
                        {user
                          ? `سطح ${user.tier} · ${toPersianDigits(user.clubPoints)} امتیاز`
                          : 'دسترسی به سفارش‌ها و پنل کاربری'}
                      </p>
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-[#8A8275]" />
                </button>
              </div>

              <div className="px-4 pb-4">
                <p className="px-2 pb-2 text-xs font-medium text-[#A8A092]">دسته‌بندی محصولات</p>
                <div className="space-y-1">
                  {drawerCategories.map((cat, idx) => (
                    <button
                      key={cat.id}
                      type="button"
                      style={{ animationDelay: `${idx * 40}ms` }}
                      onClick={() => {
                        onNavigate('shop', { category: cat.id });
                        onToggleMobileMenu(false);
                      }}
                      className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-[#D6D0C4] hover:bg-[#1D1A16] hover:text-[#DFC27D] transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#1D1A16] border border-[#2E2921] text-[#DFC27D] flex items-center justify-center">
                          {cat.icon}
                        </span>
                        {cat.label}
                      </span>
                      <ChevronLeft className="w-4 h-4 text-[#8A8275]" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#2E2921] space-y-1">
                <button
                  type="button"
                  style={{ animationDelay: '250ms' }}
                  onClick={() => {
                    onNavigate('articles');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-[#D6D0C4] hover:bg-[#1D1A16]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#1D1A16] border border-[#2E2921] text-[#DFC27D] flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    خواندنی‌ها و راهنمای خرید
                  </span>
                  <ChevronLeft className="w-4 h-4 text-[#8A8275]" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '285ms' }}
                  onClick={() => {
                    onNavigate('about');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-[#D6D0C4] hover:bg-[#1D1A16]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#1D1A16] border border-[#2E2921] text-[#DFC27D] flex items-center justify-center">
                      <Info className="w-4 h-4" />
                    </span>
                    درباره شوکا
                  </span>
                  <ChevronLeft className="w-4 h-4 text-[#8A8275]" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '320ms' }}
                  onClick={() => {
                    onNavigate('faq');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-[#D6D0C4] hover:bg-[#1D1A16]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#1D1A16] border border-[#2E2921] text-[#DFC27D] flex items-center justify-center">
                      <HelpCircle className="w-4 h-4" />
                    </span>
                    سوالات متداول
                  </span>
                  <ChevronLeft className="w-4 h-4 text-[#8A8275]" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '355ms' }}
                  onClick={() => {
                    onNavigate('contact');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-[#D6D0C4] hover:bg-[#1D1A16]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#1D1A16] border border-[#2E2921] text-[#DFC27D] flex items-center justify-center">
                      <Phone className="w-4 h-4" />
                    </span>
                    تماس با ما
                  </span>
                  <ChevronLeft className="w-4 h-4 text-[#8A8275]" />
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-[#2E2921] bg-[#1D1A16] space-y-2">
              <a
                href={`tel:${STORE_INFO.phoneLandlineRaw}`}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#161411] border border-[#3D3529] text-[#DFC27D] text-sm font-semibold"
              >
                <Phone className="w-4 h-4" />
                <span>مشاوره خرید: <span dir="ltr">{STORE_INFO.phoneLandlineDisplay}</span></span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[40px] flex items-center justify-center gap-2 rounded-xl bg-[#161411] border border-[#2E2921] text-[#D6D0C4] hover:text-[#DFC27D] text-xs font-semibold"
              >
                <Instagram className="w-4 h-4 text-[#CFA649]" />
                <span>اینستاگرام فروشگاه: <span dir="ltr">{STORE_INFO.instagramHandle}</span></span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom App Navigation Bar (Mobile Thumb Zone — 60px high) */}
      <nav
        aria-label="نوار پایین اپلیکیشن"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#161411]/95 backdrop-blur-md border-t border-[#2E2921] pb-safe"
      >
        <div
          className={`grid ${
            currentPage === 'shop' ? 'grid-cols-5' : 'grid-cols-4'
          } h-[60px] items-center`}
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'home' ? 'text-[#DFC27D]' : 'text-[#A8A092]'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={currentPage === 'home' ? 2.25 : 1.75} />
            <span className="text-[11px] font-medium whitespace-nowrap">خانه</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'shop' || currentPage === 'product'
                ? 'text-[#DFC27D]'
                : 'text-[#A8A092]'
            }`}
          >
            <Grid2X2
              className="w-5 h-5"
              strokeWidth={currentPage === 'shop' || currentPage === 'product' ? 2.25 : 1.75}
            />
            <span className="text-[11px] font-medium whitespace-nowrap">فروشگاه</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سبد خرید (${toPersianDigits(cartCount)} کالا)`}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer relative transition-colors ${
              currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                ? 'text-[#DFC27D]'
                : 'text-[#D6D0C4]'
            }`}
          >
            <span className="relative flex items-center justify-center">
              <ShoppingBag
                className="w-5 h-5 text-[#DFC27D]"
                strokeWidth={
                  currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                    ? 2.25
                    : 1.9
                }
              />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -left-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#CFA649] text-[#0E0D0B] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {toPersianDigits(cartCount)}
                </span>
              )}
            </span>
            <span className="text-[11px] font-semibold text-[#DFC27D] whitespace-nowrap">سبد خرید</span>
          </button>

          {currentPage === 'shop' && (
            <button
              type="button"
              onClick={onToggleShopFilters}
              aria-expanded={shopFiltersOpen}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                shopFiltersOpen ? 'text-[#DFC27D]' : 'text-[#A8A092]'
              }`}
            >
              <Filter className="w-5 h-5" strokeWidth={shopFiltersOpen ? 2.25 : 1.75} />
              <span className="text-[11px] font-medium whitespace-nowrap">فیلتر</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'dashboard' ? 'text-[#DFC27D]' : 'text-[#A8A092]'
            }`}
          >
            <User className="w-5 h-5" strokeWidth={currentPage === 'dashboard' ? 2.25 : 1.75} />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {user ? 'پنل من' : 'ورود'}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
