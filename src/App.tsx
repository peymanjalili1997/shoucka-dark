import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { ARTICLES, INITIAL_REVIEWS, PRODUCTS } from './data/catalog';
import { STORE_INFO } from './data/storeInfo';
import { storeApi } from './utils/browserApi';
import {
  type Address,
  type CartItem,
  type Order,
  type Product,
  type ProductCategory,
  type ProductReview,
  type ShippingMethodId,
  type UserProfile,
} from './utils/storeLogic';
import { HeaderAndMobileNav, type AppPage } from './components/HeaderAndMobileNav';
import { FloatingContact } from './components/FloatingContact';
import { HomeView } from './components/HomeView';
import { ShopArchiveView } from './components/ShopArchiveView';
import { ProductDetailView } from './components/ProductDetailView';
import { ArticlesArchiveView, ArticleDetailView } from './components/ArticlesView';
import {
  CartPageView,
  CheckoutPageView,
  ThankYouPageView,
} from './components/CartCheckoutPagesView';
import { AuthAndDashboardView } from './components/AuthAndDashboardView';
import { AboutPageView, ContactPageView, FaqPageView } from './components/StaticPagesView';

import { ShouckaLogo } from './components/ShouckaLogo';

const TOKEN_KEY = 'shoucka_auth_token';
const CART_KEY = 'shoucka_cart_items';
const GUEST_WISHLIST_KEY = 'shoucka_guest_wishlist';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(ARTICLES[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopMobileFiltersOpen, setShopMobileFiltersOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);

  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [reviewsMap, setReviewsMap] = useState<Record<string, ProductReview[]>>(INITIAL_REVIEWS);
  const [toast, setToast] = useState<{ msg: string; withCartLink?: boolean } | null>(null);

  const showToast = useCallback((msg: string, withCartLink = false) => {
    setToast({ msg, withCartLink });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(guestWishlist));
    } catch {
      // ignore storage errors
    }
  }, [guestWishlist]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    let cancelled = false;
    storeApi
      .getMe(token)
      .then((profile) => {
        if (cancelled) return;
        if (profile) {
          setUser(profile);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .catch(() => {
        // offline resilience
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (currentPage !== 'product') return;
    storeApi
      .getReviews(selectedProductId)
      .then((reviews) => {
        setReviewsMap((prev) => ({ ...prev, [selectedProductId]: reviews }));
      })
      .catch(() => {});
  }, [currentPage, selectedProductId]);

  const navigate = useCallback(
    (
      page: AppPage,
      opts?: {
        category?: ProductCategory | 'all';
        productId?: string;
        articleId?: string;
      }
    ) => {
      if (opts?.category !== undefined) setSelectedCategory(opts.category);
      if (opts?.productId) setSelectedProductId(opts.productId);
      if (opts?.articleId) setSelectedArticleId(opts.articleId);
      setShopMobileFiltersOpen(false);
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistIds = user ? user.wishlistIds : guestWishlist;

  const handleAddToCart = useCallback(
    (product: Product, colorName?: string, storage?: string) => {
      const chosenColor = colorName ?? product.colors[0]?.name ?? 'اصلی';
      const chosenStorage = storage ?? product.storages?.[0];
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.productId === product.id &&
            i.colorName === chosenColor &&
            i.storage === chosenStorage
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
          return copy;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            visualType: product.visualType,
            colorName: chosenColor,
            storage: chosenStorage,
            quantity: 1,
          },
        ];
      });
      showToast(`${product.name} به سبد خرید اضافه شد.`, true);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleToggleWishlist = useCallback(
    async (productId: string) => {
      if (!token || !user) {
        setGuestWishlist((prev) => {
          const exists = prev.includes(productId);
          showToast(exists ? 'از علاقه‌مندی‌ها حذف شد.' : 'به علاقه‌مندی‌ها اضافه شد.');
          return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        });
        return;
      }
      try {
        const data = await storeApi.toggleWishlist(token, productId);
        if (data.user) {
          setUser(data.user);
          const added = data.user.wishlistIds.includes(productId);
          showToast(added ? 'به لیست علاقه‌مندی‌های شما ذخیره شد.' : 'از علاقه‌مندی‌ها حذف شد.');
        } else if (data.error) {
          showToast(data.error);
        }
      } catch {
        showToast('خطا در ذخیره علاقه‌مندی.');
      }
    },
    [token, user, showToast]
  );

  const handleLogin = async (identifier: string, password: string): Promise<string | null> => {
    try {
      const data = await storeApi.login(identifier, password);
      if (data.error || !data.token || !data.user) return data.error || 'خطا در ورود.';
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      showToast(`خوش آمدید، ${data.user.name}`);
      return null;
    } catch {
      return 'امکان برقراری ارتباط با سرور وجود ندارد.';
    }
  };

  const handleRegister = async (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }): Promise<string | null> => {
    try {
      const data = await storeApi.register(payload);
      if (data.error || !data.token || !data.user) return data.error || 'خطا در ثبت‌نام.';
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      showToast('ثبت‌نام شما با موفقیت انجام شد.');
      return null;
    } catch {
      return 'امکان برقراری ارتباط با سرور وجود ندارد.';
    }
  };

  const handleDemoLogin = async () => {
    try {
      const data = await storeApi.demoLogin();
      if (data.token && data.user) {
        localStorage.setItem(TOKEN_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        showToast(`ورود آزمایشی با حساب ${data.user.name} انجام شد.`);
      }
    } catch {
      showToast('خطا در ورود آزمایشی.');
    }
  };

  const handleLogout = async () => {
    if (token) {
      await storeApi.logout(token).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    showToast('از حساب کاربری خارج شدید.');
  };

  const handleUpdateProfile = async (payload: {
    name: string;
    email: string;
    nationalCode: string;
    notificationsEnabled: boolean;
  }): Promise<string | null> => {
    if (!token) return 'احراز هویت منقضی شده است.';
    const data = await storeApi.updateProfile(token, payload);
    if (data.error || !data.user) return data.error || 'خطا در ذخیره اطلاعات.';
    setUser(data.user);
    return null;
  };

  const handleAddAddress = async (
    payload: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }
  ): Promise<string | null> => {
    if (!token) return 'لطفاً وارد شوید.';
    const data = await storeApi.addAddress(token, payload);
    if (data.error || !data.user) return data.error || 'خطا در ثبت آدرس.';
    setUser(data.user);
    showToast('آدرس جدید ثبت شد.');
    return null;
  };

  const handleSetDefaultAddress = async (id: string) => {
    if (!token) return;
    const data = await storeApi.setDefaultAddress(token, id);
    if (data.user) setUser(data.user);
  };

  const handleDeleteAddress = async (id: string) => {
    if (!token) return;
    const data = await storeApi.deleteAddress(token, id);
    if (data.user) setUser(data.user);
  };

  const handleCreateTicket = async (payload: {
    subject: string;
    category: 'warranty' | 'order' | 'technical';
    orderCode?: string;
    message: string;
  }): Promise<string | null> => {
    if (!token) return 'لطفاً وارد شوید.';
    const data = await storeApi.createTicket(token, payload);
    if (data.error || !data.user) return data.error || 'خطا در ثبت تیکت.';
    setUser(data.user);
    return null;
  };

  const handlePlaceOrder = async (payload: {
    promoCode: string;
    paymentMethod: 'online' | 'cod';
    shippingMethod: ShippingMethodId;
    deliveryDateLabel: string;
    deliveryTimeSlot: string;
    address: Partial<Address>;
  }): Promise<{ order?: Order; error?: string }> => {
    try {
      const data = await storeApi.placeOrder(token, {
        items: cart,
        promoCode: payload.promoCode,
        paymentMethod: payload.paymentMethod,
        shippingMethod: payload.shippingMethod,
        deliveryDateLabel: payload.deliveryDateLabel,
        deliveryTimeSlot: payload.deliveryTimeSlot,
        address: payload.address,
      });
      if (data.error || !data.order) return { error: data.error || 'خطا در ثبت سفارش.' };
      setCart([]);
      if (data.user) setUser(data.user);
      return { order: data.order };
    } catch {
      return { error: 'خطا در ثبت سفارش.' };
    }
  };

  const handleSubmitReview = async (
    productId: string,
    author: string,
    rating: number,
    comment: string
  ): Promise<string | null> => {
    try {
      const data = await storeApi.submitReview(token, productId, { author, rating, comment });
      const updatedReviews = data.reviews;
      if (data.error || !updatedReviews) return data.error || 'خطا در ثبت دیدگاه.';
      setReviewsMap((prev) => ({ ...prev, [productId]: updatedReviews }));
      return null;
    } catch {
      return 'خطا در ثبت دیدگاه.';
    }
  };

  const activeProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0],
    [selectedProductId]
  );

  const activeArticle = useMemo(
    () => ARTICLES.find((a) => a.id === selectedArticleId) ?? ARTICLES[0],
    [selectedArticleId]
  );

  const relatedArticleProducts = useMemo(
    () => PRODUCTS.filter((p) => activeArticle.relatedProductIds.includes(p.id)),
    [activeArticle]
  );

  const relatedProductsForDetail = useMemo(() => {
    const sameCat = PRODUCTS.filter(
      (p) => p.id !== activeProduct.id && p.category === activeProduct.category
    );
    const others = PRODUCTS.filter(
      (p) => p.id !== activeProduct.id && p.category !== activeProduct.category
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [activeProduct]);

  const relatedArticlesForDetail = useMemo(
    () => ARTICLES.filter((a) => a.id !== activeArticle.id).slice(0, 3),
    [activeArticle]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0E0D0B] text-[#F4F0E8] pb-[72px] md:pb-0">
      <HeaderAndMobileNav
        currentPage={currentPage}
        cartCount={cartCount}
        user={user}
        searchQuery={searchQuery}
        mobileMenuOpen={mobileMenuOpen}
        shopFiltersOpen={shopMobileFiltersOpen}
        onToggleShopFilters={() => setShopMobileFiltersOpen((v) => !v)}
        onSearchChange={setSearchQuery}
        onSearchSubmit={(q) => {
          setSearchQuery(q);
          navigate('shop');
        }}
        onToggleMobileMenu={setMobileMenuOpen}
        onNavigate={(page, opts) => navigate(page, opts)}
        onOpenCart={() => navigate('cart')}
      />

      <main className="flex-1">
        <div
          key={
            currentPage === 'product'
              ? `product-${selectedProductId}`
              : currentPage === 'article'
                ? `article-${selectedArticleId}`
                : currentPage
          }
          className="animate-page-enter"
        >
          {currentPage === 'home' && (
            <HomeView
              products={PRODUCTS}
              articles={ARTICLES}
              wishlistIds={wishlistIds}
              onNavigate={navigate}
              onQuickAdd={(p) => handleAddToCart(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {currentPage === 'shop' && (
            <ShopArchiveView
              products={PRODUCTS}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              wishlistIds={wishlistIds}
              mobileFiltersOpen={shopMobileFiltersOpen}
              onToggleMobileFilters={setShopMobileFiltersOpen}
              onCategoryChange={setSelectedCategory}
              onSearchQueryChange={setSearchQuery}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onQuickAdd={(p) => handleAddToCart(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {currentPage === 'product' && (
            <ProductDetailView
              product={activeProduct}
              relatedProducts={relatedProductsForDetail}
              reviews={reviewsMap[activeProduct.id] ?? []}
              isWishlisted={wishlistIds.includes(activeProduct.id)}
              onNavigateHome={() => navigate('home')}
              onNavigateShop={(cat) => navigate('shop', { category: cat ?? 'all' })}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onAddToCart={(p, c, s) => handleAddToCart(p, c, s)}
              onToggleWishlist={handleToggleWishlist}
              onSubmitReview={handleSubmitReview}
            />
          )}

          {currentPage === 'articles' && (
            <ArticlesArchiveView
              articles={ARTICLES}
              onSelectArticle={(id) => navigate('article', { articleId: id })}
            />
          )}

          {currentPage === 'article' && (
            <ArticleDetailView
              article={activeArticle}
              relatedArticles={relatedArticlesForDetail}
              relatedProducts={relatedArticleProducts}
              defaultAuthorName={user?.name}
              onNavigateHome={() => navigate('home')}
              onNavigateArticles={() => navigate('articles')}
              onSelectArticle={(id) => navigate('article', { articleId: id })}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onQuickAdd={(p) => handleAddToCart(p)}
            />
          )}

          {currentPage === 'about' && <AboutPageView onNavigate={(p) => navigate(p)} />}
          {currentPage === 'contact' && <ContactPageView onNavigate={(p) => navigate(p)} />}
          {currentPage === 'faq' && <FaqPageView onNavigate={(p) => navigate(p)} />}

          {currentPage === 'cart' && (
            <CartPageView
              items={cart}
              promoCode={promoCode}
              onPromoCodeChange={setPromoCode}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveCartItem}
              onGoToShop={() => navigate('shop')}
              onGoCheckout={() => navigate('checkout')}
              onSelectProduct={(id) => navigate('product', { productId: id })}
            />
          )}

          {currentPage === 'checkout' && (
            <CheckoutPageView
              items={cart}
              promoCode={promoCode}
              user={user}
              onPlaceOrder={handlePlaceOrder}
              onOrderSuccess={(order) => {
                setLastConfirmedOrder(order);
                setPromoCode('');
                navigate('thank-you');
              }}
              onBackToCart={() => navigate('cart')}
              onGoToShop={() => navigate('shop')}
              onGoToDashboard={() => navigate('dashboard')}
            />
          )}

          {currentPage === 'thank-you' && (
            <ThankYouPageView
              order={lastConfirmedOrder}
              user={user}
              onGoToDashboard={() => navigate('dashboard')}
              onGoToShop={() => navigate('shop')}
              onGoHome={() => navigate('home')}
            />
          )}

          {currentPage === 'dashboard' && (
            <AuthAndDashboardView
              user={user}
              products={PRODUCTS}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onDemoLogin={handleDemoLogin}
              onLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
              onAddAddress={handleAddAddress}
              onSetDefaultAddress={handleSetDefaultAddress}
              onDeleteAddress={handleDeleteAddress}
              onCreateTicket={handleCreateTicket}
              onToggleWishlist={handleToggleWishlist}
              onQuickAdd={(p) => handleAddToCart(p)}
              onSelectProduct={(id) => navigate('product', { productId: id })}
            />
          )}
        </div>
      </main>

      {/* Rich Minimal 4-Column Footer */}
      <footer id="site-footer" className="bg-[#161411] border-t border-[#2E2921] mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3.5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#CFA649] rounded-xl"
            >
              <ShouckaLogo />
            </button>
            <p className="text-xs sm:text-sm text-[#A8A092] leading-relaxed max-w-sm">
              {STORE_INFO.aboutSummary}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#DFC27D]">
              <span className="px-2.5 py-1 rounded-lg bg-[#1D1A16] border border-[#3D3529]">
                تضمین اصالت سنگ طبیعی
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#1D1A16] border border-[#3D3529]">
                ارسال به سراسر کشور
              </span>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-[#1D1A16] border border-[#3D3529] hover:border-[#CFA649] inline-flex items-center gap-1.5 transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#CFA649]" />
                <span dir="ltr">{STORE_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-[#F5F2EB]">دسته‌بندی محصولات</h3>
            <ul className="space-y-2 text-xs text-[#A8A092]">
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'bracelets' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  دستبند سنگ طبیعی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'rings' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  انگشتر و مروارید
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'earrings' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  گوشواره لاکچری و مینی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'necklaces' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  گردنبند و مدال
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'brooches' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  سنجاق سینه
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'sets' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  ست، نیم‌ست و کارت هدیه
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'hair' })} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  کش و گیره مو
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-[#F5F2EB]">راهنما و دسترسی</h3>
            <ul className="space-y-2 text-xs text-[#A8A092]">
              <li>
                <button type="button" onClick={() => navigate('about')} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  درباره شوکا
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('contact')} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  تماس با ما و مشاوره
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('faq')} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  سوالات متداول
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('articles')} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  مجله شوکا (دانشنامه کانی‌ها)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('dashboard')} className="hover:text-[#DFC27D] transition-colors cursor-pointer">
                  پنل کاربری و پیگیری سفارش
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5 text-xs text-[#A8A092]">
            <h3 className="text-sm font-bold text-[#F5F2EB]">ارتباط با دفتر مرکزی شوکا</h3>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#CFA649] shrink-0 mt-0.5" />
              <span>{STORE_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2 tabular-nums">
              <Phone className="w-4 h-4 text-[#CFA649] shrink-0" />
              <span className="flex flex-wrap items-center gap-2">
                <a href={`tel:${STORE_INFO.phoneLandlineRaw}`} dir="ltr" className="hover:text-[#DFC27D] font-semibold">
                  {STORE_INFO.phoneLandlineDisplay}
                </a>
                <span className="text-[#5C5346]">·</span>
                <a href={`tel:${STORE_INFO.phoneMobilePrimaryRaw}`} dir="ltr" className="hover:text-[#DFC27D] font-semibold">
                  {STORE_INFO.phoneMobilePrimaryDisplay}
                </a>
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#CFA649] shrink-0" />
              <span dir="ltr">{STORE_INFO.email}</span>
            </p>
            <p className="flex items-center gap-2">
              <Instagram className="w-4 h-4 text-[#CFA649] shrink-0" />
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-semibold text-[#DFC27D] hover:underline"
              >
                {STORE_INFO.instagramHandle}
              </a>
            </p>
            <p className="text-[11px] text-[#8A8275] pt-1">
              پاسخگویی: {STORE_INFO.hours}
            </p>
          </div>
        </div>
        <div className="border-t border-[#2E2921] py-4 px-4 text-center text-[11px] text-[#8A8275]">
          تمامی حقوق مادی و معنوی متعلق به شرکت {STORE_INFO.companyName} — فروشگاه اینترنتی شوکا است · ۱۴۰۵
        </div>
      </footer>

      <FloatingContact />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 md:top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1D1A16] border border-[#CFA649]/50 text-[#F5F2EB] text-xs font-medium shadow-2xl shadow-black/60 inline-flex items-center gap-3 animate-sheet-up max-w-[92vw]"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#DFC27D] shrink-0" />
            <span>{toast.msg}</span>
          </span>
          {toast.withCartLink && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                navigate('cart');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] text-[11px] font-bold whitespace-nowrap cursor-pointer"
            >
              مشاهده سبد خرید
            </button>
          )}
        </div>
      )}
    </div>
  );
}
