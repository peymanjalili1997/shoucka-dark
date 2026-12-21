import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  filterAndSortProducts,
  formatToman,
  toPersianDigits,
  type PriceRangeFilter,
  type Product,
  type ProductCategory,
  type SortOption,
} from '../utils/storeLogic';
import { CATEGORY_ITEMS } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

const PAGE_SIZE = 12;

interface ShopArchiveViewProps {
  products: Product[];
  selectedCategory: ProductCategory | 'all';
  searchQuery: string;
  wishlistIds: string[];
  mobileFiltersOpen: boolean;
  onToggleMobileFilters: (open: boolean) => void;
  onCategoryChange: (cat: ProductCategory | 'all') => void;
  onSearchQueryChange: (q: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const PRICE_RANGES: { id: PriceRangeFilter; label: string }[] = [
  { id: 'all', label: 'همه محدوده‌های قیمتی' },
  { id: 'under-2m', label: 'زیر ۲ میلیون تومان' },
  { id: '2m-5m', label: '۲ تا ۵ میلیون تومان' },
  { id: 'over-5m', label: 'بالای ۵ میلیون تومان' },
];

export const ShopArchiveView: React.FC<ShopArchiveViewProps> = ({
  products,
  selectedCategory,
  searchQuery,
  wishlistIds,
  mobileFiltersOpen,
  onToggleMobileFilters,
  onCategoryChange,
  onSearchQueryChange,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sort, setSort] = useState<SortOption>('featured');
  const [currentPage, setCurrentPage] = useState(1);

  const brandsWithCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.brand, (map.get(p.brand) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([brand, count]) => ({ brand, count }));
  }, [products]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: selectedCategory,
        brands: selectedBrands,
        priceRange,
        query: searchQuery,
        sort,
        onlyInStock,
      }),
    [products, selectedCategory, selectedBrands, priceRange, searchQuery, sort, onlyInStock]
  );

  // Reset to page 1 when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedBrands, priceRange, searchQuery, sort, onlyInStock]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const handlePageChange = (page: number) => {
    const next = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    onCategoryChange('all');
    setSelectedBrands([]);
    setPriceRange('all');
    onSearchQueryChange('');
    setOnlyInStock(false);
    setSort('featured');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedBrands.length > 0 ||
    priceRange !== 'all' ||
    onlyInStock ||
    searchQuery.trim().length > 0;

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Sidebar Header & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-[#2E2921]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F5F2EB]">
          <Filter className="w-4 h-4 text-[#CFA649]" />
          <span>فیلترهای محصولات</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#CFA649] hover:text-[#DFC27D] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>حذف همه</span>
          </button>
        )}
      </div>

      {/* Filter 1: Search Query */}
      <div className="space-y-2">
        <label htmlFor="sidebar-search" className="block text-xs font-bold text-[#E6E0D4]">
          جستجو در نام محصول و کالکشن
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A8275] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="sidebar-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="نام سنگ، مدل یا کالکشن..."
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-[#161411] border border-[#2E2921] text-xs sm:text-sm text-[#F5F2EB] placeholder:text-[#8A8275] focus:outline-none focus:border-[#B88928]"
          />
        </div>
      </div>

      {/* Filter 2: Categories */}
      <div className="space-y-2.5 pt-2 border-t border-[#2E2921]">
        <p className="text-xs font-bold text-[#E6E0D4]">دسته‌بندی</p>
        <div className="space-y-1">
          {CATEGORY_ITEMS.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id as ProductCategory | 'all')}
                className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#CFA649] text-[#0E0D0B] font-bold'
                    : 'bg-[#161411] border border-[#2E2921] text-[#D6D0C4] hover:border-[#CFA649]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'text-[#0E0D0B]/75' : 'text-[#8A8275]'
                  }`}
                >
                  {toPersianDigits(count)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter 3: Collection / Stone Line Checkboxes */}
      <div className="space-y-2.5 pt-2 border-t border-[#2E2921]">
        <p className="text-xs font-bold text-[#E6E0D4]">کالکشن و خط تولید</p>
        <div className="space-y-2 max-h-[220px] overflow-y-auto pl-1">
          {brandsWithCount.map(({ brand, count }) => {
            const checked = selectedBrands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center justify-between gap-2 text-xs text-[#D6D0C4] cursor-pointer py-1"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(brand)}
                    className="w-4 h-4 rounded accent-[#B88928] cursor-pointer"
                  />
                  <span className={checked ? 'font-semibold text-[#F5F2EB]' : ''}>{brand}</span>
                </span>
                <span className="text-[11px] text-[#8A8275] tabular-nums">
                  ({toPersianDigits(count)})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Filter 4: Price Range */}
      <div className="space-y-2.5 pt-2 border-t border-[#2E2921]">
        <p className="text-xs font-bold text-[#E6E0D4]">محدوده قیمت</p>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = priceRange === range.id;
            return (
              <button
                key={range.id}
                type="button"
                onClick={() => setPriceRange(range.id)}
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-xl text-xs text-right flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2B2214] border border-[#B88928] text-[#DFC27D] font-semibold'
                    : 'bg-[#161411] border border-[#2E2921] text-[#D6D0C4] hover:border-[#C89D3C]'
                }`}
              >
                <span>{range.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-[#CFA649]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter 5: In-Stock Toggle */}
      <div className="pt-2 border-t border-[#2E2921]">
        <button
          type="button"
          onClick={() => setOnlyInStock((v) => !v)}
          aria-pressed={onlyInStock}
          className={`w-full min-h-[42px] px-3.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
            onlyInStock
              ? 'bg-[#2B2214] border-[#B88928] text-[#DFC27D] font-semibold'
              : 'bg-[#161411] border-[#2E2921] text-[#D6D0C4] hover:border-[#C89D3C]'
          }`}
        >
          <span>فقط کالاهای موجود در انبار</span>
          <span
            className={`w-5 h-5 rounded-md flex items-center justify-center ${
              onlyInStock ? 'bg-[#CFA649] text-[#0E0D0B]' : 'bg-[#26221C] text-[#8A8275]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6">
      {/* Minimal Page Title (without subtitle; count hidden on mobile and shown on desktop) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2E2921] pb-4 md:pb-5">
        <h1 className="text-xl sm:text-3xl font-extrabold text-[#F5F2EB]">
          محصولات فروشگاه شوکا
        </h1>

        <div className="hidden md:flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onToggleMobileFilters(!mobileFiltersOpen)}
            className="lg:hidden min-h-[40px] px-4 py-2 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-xs font-semibold text-[#DFC27D] inline-flex items-center gap-2 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>فیلتر محصولات</span>
          </button>

          <p className="text-xs sm:text-sm text-[#B8B0A0] tabular-nums whitespace-nowrap">
            نمایش {toPersianDigits(filteredProducts.length)} از {toPersianDigits(products.length)} محصول
          </p>
        </div>
      </div>

      {/* Mobile / Tablet Filter Drawer Modal (triggered via mobile bottom navbar فیلتر button) */}
      {mobileFiltersOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 lg:hidden flex items-end md:items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="فیلترهای محصولات"
          >
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
              onClick={() => onToggleMobileFilters(false)}
            />
            <div className="relative z-10 w-full md:max-w-lg max-h-[84vh] bg-[#1D1A16] rounded-t-3xl md:rounded-3xl border border-[#2E2921] shadow-2xl flex flex-col overflow-hidden animate-sheet-up">
              <div className="px-5 py-4 bg-[#161411] border-b border-[#2E2921] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#CFA649]" />
                  <span className="text-sm font-bold text-[#F5F2EB]">فیلتر محصولات</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMobileFilters(false)}
                  aria-label="بستن فیلترها"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#B8B0A0] hover:bg-[#26221C] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">{filterSidebarContent}</div>

              <div className="p-4 bg-[#161411] border-t border-[#2E2921] shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleMobileFilters(false)}
                  className="w-full h-11 rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] font-bold text-xs sm:text-sm font-semibold transition-colors cursor-pointer tabular-nums"
                >
                  مشاهده {toPersianDigits(filteredProducts.length)} محصول
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Main Two-Column Archive Layout: Right Filters Sidebar + Left Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Desktop Persistent Sidebar with All Product Filters */}
        <aside
          aria-label="فیلترهای فروشگاه"
          className="hidden lg:block lg:col-span-3 rounded-2xl bg-[#1D1A16] border border-[#2E2921] p-5 sticky top-[132px]"
        >
          {filterSidebarContent}
        </aside>

        {/* Products Column */}
        <div className="lg:col-span-9 space-y-6">
          {/* Clean Top Sort & Summary Strip */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#1D1A16] border border-[#2E2921] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8B0A0] min-w-0">
              {/* Mobile shows concise "X از Y" count in place of "همه دسته‌ها" */}
              <span className="md:hidden font-semibold text-[#E6E0D4] tabular-nums whitespace-nowrap">
                {toPersianDigits(filteredProducts.length)} از {toPersianDigits(products.length)}
              </span>

              {/* Desktop keeps category label */}
              <span className="hidden md:inline font-medium">
                {selectedCategory === 'all'
                  ? 'همه دسته‌ها'
                  : CATEGORY_ITEMS.find((c) => c.id === selectedCategory)?.label}
              </span>

              {selectedBrands.length > 0 && (
                <span className="hidden sm:inline">· کالکشن: {selectedBrands.join('، ')}</span>
              )}
              {priceRange !== 'all' && (
                <span className="hidden sm:inline">
                  · {PRICE_RANGES.find((r) => r.id === priceRange)?.label}
                </span>
              )}
              {searchQuery.trim() && (
                <span className="truncate max-w-[140px] sm:max-w-none">
                  · «{searchQuery}»
                </span>
              )}
            </div>

            {/* Icon + Select only (no "مرتب‌سازی:" visible text label) */}
            <div className="flex items-center gap-2 mr-auto shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-[#CFA649] shrink-0" aria-hidden="true" />
              <select
                id="shop-sort"
                aria-label="مرتب‌سازی محصولات"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="h-9 px-3 rounded-xl bg-[#161411] border border-[#2E2921] text-xs font-medium text-[#E6E0D4] focus:outline-none focus:border-[#B88928] cursor-pointer"
              >
                <option value="featured">پیشنهاد ویژه</option>
                <option value="price-asc">ارزان‌ترین</option>
                <option value="price-desc">گران‌ترین</option>
                <option value="rating">محبوب‌ترین</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-[#1D1A16] border border-[#2E2921] py-16 px-6 text-center space-y-4">
              <p className="text-base font-semibold text-[#F5F2EB]">
                محصولی با فیلترهای انتخاب‌شده پیدا نشد.
              </p>
              <p className="text-sm text-[#A8A092]">
                فیلترهای سایدبار یا عبارت جستجو را تغییر دهید.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#CFA649] text-[#0E0D0B] font-bold text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>بازنشانی همه فیلترها</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                {paginatedProducts.map((product) => {
                  const isWish = wishlistIds.includes(product.id);
                  return (
                    <article key={product.id} className="group flex flex-col">
                      <div className="relative aspect-square rounded-2xl bg-[#161411] border border-[#2E2921] group-hover:border-[#D4B475] transition-colors overflow-hidden p-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.id)}
                          className="w-full h-full rounded-xl overflow-hidden block cursor-pointer bg-[#1D1A16]"
                          aria-label={`جزئیات ${product.name}`}
                        >
                          <ProductVisual
                            visualType={product.visualType}
                            image={product.image}
                            alt={product.name}
                            className="group-hover:scale-[1.04] transition-transform duration-300"
                          />
                        </button>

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

                      <div className="pt-3 flex-1 flex flex-col justify-between gap-3 px-0.5">
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#A8A092] truncate">
                            <span>{product.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.brand}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {product.stock > 0
                                ? `موجود (${toPersianDigits(product.stock)})`
                                : 'ناموجود'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            className="mt-1 text-right block w-full cursor-pointer"
                          >
                            <h2 className="text-xs sm:text-sm font-semibold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors line-clamp-2 leading-snug min-h-[38px]">
                              {product.name}
                            </h2>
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

              {/* Pagination Controls (12 products per page) */}
              {totalPages > 1 && (
                <nav
                  aria-label="صفحه‌بندی محصولات"
                  className="pt-4 border-t border-[#2E2921] flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <p className="text-xs text-[#A8A092] tabular-nums">
                    صفحه {toPersianDigits(safePage)} از {toPersianDigits(totalPages)} · نمایش{' '}
                    {toPersianDigits((safePage - 1) * PAGE_SIZE + 1)} تا{' '}
                    {toPersianDigits(Math.min(safePage * PAGE_SIZE, filteredProducts.length))} از{' '}
                    {toPersianDigits(filteredProducts.length)} کالا
                  </p>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage - 1)}
                      disabled={safePage === 1}
                      aria-label="صفحه قبلی"
                      className="h-9 px-2.5 rounded-xl border border-[#2E2921] bg-[#161411] hover:border-[#CFA649] text-[#D6D0C4] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span className="hidden sm:inline">قبلی</span>
                    </button>

                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                      const active = pageNum === safePage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => handlePageChange(pageNum)}
                          aria-current={active ? 'page' : undefined}
                          className={`w-9 h-9 rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#CFA649] text-[#0E0D0B] shadow-xs'
                              : 'bg-[#161411] border border-[#2E2921] text-[#D6D0C4] hover:border-[#CFA649] hover:text-[#DFC27D]'
                          }`}
                        >
                          {toPersianDigits(pageNum)}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage + 1)}
                      disabled={safePage === totalPages}
                      aria-label="صفحه بعدی"
                      className="h-9 px-2.5 rounded-xl border border-[#2E2921] bg-[#161411] hover:border-[#CFA649] text-[#D6D0C4] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <span className="hidden sm:inline">بعدی</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

