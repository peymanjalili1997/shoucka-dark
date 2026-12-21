import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Home,
  ListOrdered,
  MessageSquare,
  Search,
  Send,
  ShoppingBag,
  Tag,
  UserCheck,
} from 'lucide-react';
import {
  formatToman,
  toPersianDigits,
  type Article,
  type ArticleComment,
  type Product,
} from '../utils/storeLogic';
import { INITIAL_ARTICLE_COMMENTS } from '../data/articles';
import { storeApi } from '../utils/browserApi';
import { ArticleVisual, ProductVisual } from './ProductVisual';

interface ArticlesArchiveViewProps {
  articles: Article[];
  onSelectArticle: (articleId: string) => void;
}

export const ArticlesArchiveView: React.FC<ArticlesArchiveViewProps> = ({
  articles,
  onSelectArticle,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('همه');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['همه', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedCat !== 'همه' && a.category !== selectedCat) return false;
      if (q && !`${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [articles, selectedCat, query]);

  const leadArticle = filtered.find((a) => a.featured) ?? filtered[0];
  const restArticles = filtered.filter((a) => a.id !== leadArticle?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2E2921] pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F2EB]">
          مجله شوکا | دریچه‌ای رو به علم کانی‌ها
        </h1>

        <div className="relative w-full md:w-72">
          <label htmlFor="article-search" className="sr-only">
            جستجو در مقالات
          </label>
          <Search className="w-4 h-4 text-[#8A8275] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="article-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در عنوان مقالات..."
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-[#1D1A16] border border-[#2E2921] text-sm focus:outline-none focus:border-[#B88928] focus:bg-[#26221C]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const active = selectedCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#CFA649] text-[#0E0D0B] border-[#CFA649] font-bold'
                  : 'bg-[#161411] text-[#D6D0C4] border-[#2E2921] hover:border-[#CFA649]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-[#1D1A16] border border-[#2E2921] p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#F5F2EB]">مقاله‌ای با این جستجو یافت نشد.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('همه');
              setQuery('');
            }}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[#CFA649] text-[#0E0D0B] font-bold text-xs font-semibold cursor-pointer"
          >
            نمایش همه مقالات
          </button>
        </div>
      ) : (
        <>
          {leadArticle && (
            <article className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-[#161411] border border-[#2E2921] overflow-hidden">
              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle.id)}
                className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[340px] bg-[#1D1A16] overflow-hidden block cursor-pointer"
              >
                <ArticleVisual article={leadArticle} className="w-full h-full object-cover" />
              </button>

              <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-center space-y-4">
                <div className="flex items-center gap-2 text-xs text-[#A8A092]">
                  <span className="font-semibold text-[#DFC27D]">{leadArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{leadArticle.readTime}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle.id)}
                  className="text-right cursor-pointer"
                >
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F5F2EB] hover:text-[#DFC27D] transition-colors leading-snug">
                    {leadArticle.title}
                  </h2>
                </button>

                <p className="text-sm text-[#B8B0A0] leading-relaxed">{leadArticle.excerpt}</p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(leadArticle.id)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] hover:bg-[#CFA649] hover:text-[#0E0D0B] hover:border-[#CFA649] text-[#DFC27D] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>مطالعه کامل مقاله</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {restArticles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {restArticles.map((article) => (
                <article
                  key={article.id}
                  className="group rounded-2xl bg-[#161411] border border-[#2E2921] hover:border-[#D4B475] overflow-hidden transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.id)}
                    className="aspect-[16/10] bg-[#1D1A16] overflow-hidden block w-full cursor-pointer"
                  >
                    <ArticleVisual
                      article={article}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-[#A8A092]">
                        <span>{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.readTime}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectArticle(article.id)}
                        className="mt-2 text-right block w-full cursor-pointer"
                      >
                        <h3 className="text-base font-bold text-[#F5F2EB] group-hover:text-[#DFC27D] transition-colors leading-snug">
                          {article.title}
                        </h3>
                      </button>

                      <p className="text-xs text-[#A8A092] mt-2 line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectArticle(article.id)}
                      className="text-xs font-semibold text-[#DFC27D] inline-flex items-center gap-1.5 self-start cursor-pointer"
                    >
                      <span>ادامه مطلب</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface ArticleDetailViewProps {
  article: Article;
  relatedArticles: Article[];
  relatedProducts: Product[];
  defaultAuthorName?: string;
  onNavigateHome: () => void;
  onNavigateArticles: () => void;
  onSelectArticle: (articleId: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const ArticleDetailView: React.FC<ArticleDetailViewProps> = ({
  article,
  relatedArticles,
  relatedProducts,
  defaultAuthorName = '',
  onNavigateHome,
  onNavigateArticles,
  onSelectArticle,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [comments, setComments] = useState<ArticleComment[]>(
    () => INITIAL_ARTICLE_COMMENTS[article.id] ?? []
  );
  const [authorInput, setAuthorInput] = useState(defaultAuthorName);
  const [commentInput, setCommentInput] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSuccess, setCommentSuccess] = useState<string | null>(null);

  useEffect(() => {
    setComments(INITIAL_ARTICLE_COMMENTS[article.id] ?? []);
    setCommentError(null);
    setCommentSuccess(null);
    let cancelled = false;
    storeApi
      .getArticleComments(article.id)
      .then((list) => {
        if (!cancelled) {
          setComments(list);
        }
      })
      .catch(() => {
        // Ignore transient offline error; seeded comments stay visible
      });
    return () => {
      cancelled = true;
    };
  }, [article.id]);

  useEffect(() => {
    if (defaultAuthorName && !authorInput) {
      setAuthorInput(defaultAuthorName);
    }
  }, [defaultAuthorName]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);
    setCommentSuccess(null);
    const trimmedAuthor = authorInput.trim();
    const trimmedText = commentInput.trim();
    if (trimmedAuthor.length < 2) {
      setCommentError('لطفاً نام خود را وارد کنید (حداقل ۲ حرف).');
      return;
    }
    if (trimmedText.length < 5) {
      setCommentError('لطفاً متن نظر خود را کامل‌تر بنویسید (حداقل ۵ حرف).');
      return;
    }
    setSubmittingComment(true);
    try {
      const token = localStorage.getItem('shoucka_auth_token');
      const data = await storeApi.submitArticleComment(token, article.id, {
        author: trimmedAuthor,
        comment: trimmedText,
      });
      if (data.error || !data.comments) {
        setCommentError(data.error || 'خطا در ثبت دیدگاه.');
      } else {
        setComments(data.comments);
        setCommentInput('');
        setCommentSuccess('دیدگاه شما با موفقیت ثبت شد و نمایش داده می‌شود.');
      }
    } catch {
      setCommentError('امکان ارسال نظر در حال حاضر وجود ندارد.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-8">
      <nav
        aria-label="مسیر صفحه"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#A8A092]"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 hover:text-[#DFC27D] transition-colors cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 text-[#CFA649]" />
          <span>خانه</span>
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-[#8A8275] shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={onNavigateArticles}
          className="hover:text-[#DFC27D] transition-colors cursor-pointer"
        >
          راهنما و مقالات
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-[#8A8275] shrink-0" aria-hidden="true" />
        <span className="text-[#B8B0A0]">{article.category}</span>
        <ChevronLeft className="w-3.5 h-3.5 text-[#8A8275] shrink-0" aria-hidden="true" />
        <span
          className="font-semibold text-[#F5F2EB] truncate max-w-[200px] sm:max-w-lg"
          aria-current="page"
        >
          {article.title}
        </span>
      </nav>

      {/* Two-Column Article Layout: Main Article Content + Sticky Sidebar (TOC + Related Articles) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 space-y-7">
          <header>
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#F5F2EB] leading-snug text-balance">
              {article.title}
            </h1>
          </header>

          {/* Cover Image + Metadata Strip directly underneath */}
          <div className="space-y-3">
            <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-[#1D1A16] border border-[#2E2921]">
              <ArticleVisual article={article} className="w-full h-full object-cover" />
            </div>

            <div
              aria-label="اطلاعات مقاله"
              className="rounded-2xl bg-[#1D1A16] border border-[#2E2921] px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#B8B0A0]"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-[#E6E0D4]">
                <UserCheck className="w-4 h-4 text-[#CFA649] shrink-0" />
                <span>نویسنده: {article.author}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#CFA649] shrink-0" />
                <span>انتشار: {article.date}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#CFA649] shrink-0" />
                <span>دسته: {article.category}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-4 h-4 text-[#CFA649] shrink-0" />
                <span>{article.readTime}</span>
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('article-comments')}
                className="inline-flex items-center gap-1.5 text-[#DFC27D] font-semibold hover:underline tabular-nums cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>{toPersianDigits(comments.length)} دیدگاه</span>
              </button>
            </div>
          </div>

          {/* Key Takeaways */}
          <section
            id="article-takeaways"
            className="rounded-2xl bg-[#1D1A16] border border-[#2E2921] p-5 sm:p-6 space-y-3 scroll-mt-28"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#DFC27D]">
              <BookmarkCheck className="w-4 h-4" />
              <h2>خلاصه نکات کلیدی مقاله</h2>
            </div>
            <ul className="space-y-2">
              {article.keyTakeaways.map((point) => (
                <li
                  key={point}
                  className="text-xs sm:text-sm text-[#D6D0C4] leading-relaxed flex items-start gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B88928] mt-2 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Structured Long-Form Body Sections */}
          <div className="space-y-8">
            {article.sections.map((sec, idx) => (
              <section
                key={sec.id || sec.heading}
                id={`article-sec-${idx}`}
                className="space-y-3 scroll-mt-28"
              >
                <h2 className="text-base sm:text-xl font-bold text-[#F5F2EB]">{sec.heading}</h2>
                <div className="space-y-3.5">
                  {sec.paragraphs.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-sm sm:text-[15px] text-[#D6D0C4] leading-[1.95] text-justify"
                    >
                      {para}
                    </p>
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1 pr-2">
                      {sec.bullets.map((item) => (
                        <li
                          key={item}
                          className="text-sm text-[#D6D0C4] leading-relaxed flex items-start gap-2.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B88928] mt-2.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          {/* Related Products Referenced in Article */}
          {relatedProducts.length > 0 && (
            <section
              id="article-related-products"
              className="pt-8 border-t border-[#2E2921] space-y-4 scroll-mt-28"
            >
              <h2 className="text-lg font-bold text-[#F5F2EB]">محصولات مرتبط با این مقاله</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#1D1A16] border border-[#2E2921]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-[#161411] border border-[#2E2921] shrink-0 cursor-pointer"
                    >
                      <ProductVisual
                        visualType={product.visualType}
                        image={product.image}
                        alt={product.name}
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="text-right block w-full cursor-pointer"
                      >
                        <h3 className="text-sm font-semibold text-[#F5F2EB] truncate hover:text-[#DFC27D]">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-xs font-bold text-[#E6E0D4] tabular-nums">
                        {formatToman(product.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product)}
                        className="text-xs font-semibold text-[#DFC27D] inline-flex items-center gap-1 pt-1 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>افزودن به سبد</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {/* Article Reader Comments Section */}
          <section
            id="article-comments"
            className="pt-8 border-t border-[#2E2921] space-y-6 scroll-mt-28"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-[#CFA649] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#F5F2EB]">
                    دیدگاه‌ها و نظرات خوانندگان
                  </h2>
                  <p className="text-xs text-[#A8A092] tabular-nums">
                    {toPersianDigits(comments.length)} دیدگاه ثبت شده است
                  </p>
                </div>
              </div>
            </div>

            {/* Submit New Comment Form */}
            <form
              onSubmit={handleSubmitComment}
              className="rounded-2xl border border-[#2E2921] bg-[#1D1A16] p-5 sm:p-6 space-y-4"
            >
              <h3 className="text-sm font-bold text-[#F5F2EB]">ثبت دیدگاه جدید</h3>

              {commentError && (
                <div className="rounded-xl bg-red-950/50 border border-red-800/60 px-3.5 py-2.5 text-xs text-red-300">
                  {commentError}
                </div>
              )}

              {commentSuccess && (
                <div className="rounded-xl bg-emerald-950/50 border border-emerald-700/60 px-3.5 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{commentSuccess}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="article-comment-author"
                  className="block text-xs font-medium text-[#D6D0C4] mb-1.5"
                >
                  نام و نام خانوادگی
                </label>
                <input
                  id="article-comment-author"
                  type="text"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  placeholder="مثلاً: علی محمدی"
                  className="w-full sm:max-w-xs h-11 px-3.5 rounded-xl bg-[#161411] border border-[#3D3529] text-sm focus:outline-none focus:border-[#B88928]"
                />
              </div>

              <div>
                <label
                  htmlFor="article-comment-body"
                  className="block text-xs font-medium text-[#D6D0C4] mb-1.5"
                >
                  متن دیدگاه یا پرسش شما
                </label>
                <textarea
                  id="article-comment-body"
                  rows={3}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="تجربه یا سوال خود درباره این موضوع را بنویسید..."
                  className="w-full p-3.5 rounded-xl bg-[#161411] border border-[#3D3529] text-sm focus:outline-none focus:border-[#B88928]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingComment}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] disabled:opacity-60 text-[#0E0D0B] font-bold text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submittingComment ? 'در حال ثبت...' : 'ارسال دیدگاه'}</span>
              </button>
            </form>

            {/* Comments List */}
            {comments.length === 0 ? (
              <p className="text-xs text-[#A8A092] text-center py-6 bg-[#161411] rounded-2xl border border-[#2E2921]">
                هنوز دیدگاهی ثبت نشده است. اولین نفری باشید که نظر می‌دهید.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#2E2921] bg-[#161411] p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#1D1A16] border border-[#3D3529] text-[#CFA649] text-xs font-bold flex items-center justify-center shrink-0">
                          {c.author.slice(0, 1)}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#F5F2EB]">
                          {c.author}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#8A8275] tabular-nums">{c.date}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#D6D0C4] leading-relaxed pr-10">
                      {c.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </article>

        {/* Sticky Article Sidebar: Table of Contents + Related Articles */}
        <aside
          aria-label="فهرست مطالب و مقاله‌های مرتبط"
          className="lg:col-span-4 space-y-6 lg:sticky lg:top-[132px]"
        >
          {/* Table of Contents (فهرست مطالب) */}
          <section className="rounded-3xl bg-[#1D1A16] border border-[#2E2921] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-[#CFA649]" />
              <h2 className="text-base font-bold text-[#F5F2EB]">فهرست مطالب</h2>
            </div>

            <nav aria-label="فهرست بخش‌های مقاله">
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('article-takeaways')}
                    className="w-full text-right px-3 py-2 rounded-xl bg-[#161411] border border-[#2E2921] hover:border-[#CFA649] text-[#E6E0D4] hover:text-[#DFC27D] font-medium transition-colors cursor-pointer"
                  >
                    خلاصه نکات کلیدی
                  </button>
                </li>
                {article.sections.map((sec, idx) => {
                  const hasLeadingNumber = /^[۰-۹0-9]+\./.test(sec.heading.trim());
                  return (
                    <li key={sec.heading}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(`article-sec-${idx}`)}
                        className="w-full text-right px-3 py-2 rounded-xl bg-[#161411] border border-[#2E2921] hover:border-[#CFA649] text-[#D6D0C4] hover:text-[#DFC27D] transition-colors cursor-pointer flex items-center gap-2"
                      >
                        {!hasLeadingNumber && (
                          <span className="text-[#CFA649] font-bold tabular-nums shrink-0">
                            {toPersianDigits(idx + 1)}.
                          </span>
                        )}
                        <span className="leading-snug">{sec.heading}</span>
                      </button>
                    </li>
                  );
                })}
                {relatedProducts.length > 0 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('article-related-products')}
                      className="w-full text-right px-3 py-2 rounded-xl bg-[#161411] border border-[#2E2921] hover:border-[#CFA649] text-[#D6D0C4] hover:text-[#DFC27D] transition-colors cursor-pointer"
                    >
                      محصولات پیشنهادی مرتبط
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('article-comments')}
                    className="w-full text-right px-3 py-2 rounded-xl bg-[#161411] border border-[#2E2921] hover:border-[#CFA649] text-[#D6D0C4] hover:text-[#DFC27D] transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span>دیدگاه‌ها و نظرات</span>
                    <span className="text-[11px] font-bold text-[#CFA649] tabular-nums">
                      {toPersianDigits(comments.length)}
                    </span>
                  </button>
                </li>
              </ul>
            </nav>

            <div className="pt-3 border-t border-[#3D3529] flex items-center gap-2 text-xs text-[#B8B0A0]">
              <UserCheck className="w-4 h-4 text-[#CFA649] shrink-0" />
              <span>نگارش: {article.author}</span>
            </div>
          </section>

          {/* Related Articles (مقاله‌های مرتبط) */}
          {relatedArticles.length > 0 && (
            <section className="rounded-3xl bg-[#161411] border border-[#2E2921] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#F5F2EB]">مقاله‌های مرتبط</h2>
              <div className="space-y-3">
                {relatedArticles.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectArticle(rel.id)}
                    className="group w-full p-3 rounded-2xl bg-[#1D1A16] hover:bg-[#26221C] border border-[#2E2921] hover:border-[#CFA649] flex items-center gap-3 text-right transition-colors cursor-pointer"
                  >
                    <span className="w-16 h-14 rounded-xl overflow-hidden bg-[#161411] border border-[#2E2921] shrink-0">
                      <ArticleVisual article={rel} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] text-[#CFA649]">{rel.category}</span>
                      <span className="block text-xs font-bold text-[#F5F2EB] group-hover:text-[#DFC27D] line-clamp-2 mt-0.5 leading-snug">
                        {rel.title}
                      </span>
                    </span>
                    <ChevronLeft className="w-4 h-4 text-[#8A8275] group-hover:text-[#CFA649] shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
