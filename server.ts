import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  calculateCartSummary,
  calculateEarnedPoints,
  computeUserTier,
  filterAndSortProducts,
  normalizeDigits,
  SHIPPING_METHODS,
  validateEmail,
  validateIranMobile,
  type Address,
  type ArticleComment,
  type CartItem,
  type Order,
  type ProductReview,
  type ShippingMethodId,
  type SupportTicket,
  type UserProfile,
} from './src/utils/storeLogic';
import {
  ARTICLES,
  INITIAL_ARTICLE_COMMENTS,
  INITIAL_REVIEWS,
  PRODUCTS,
} from './src/data/catalog';

interface StoredUser {
  id: string;
  passwordHash: string;
  profile: UserProfile;
}

interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface StoreDatabase {
  users: Record<string, StoredUser>;
  sessions: Record<string, string>; // token -> userId
  reviews: Record<string, ProductReview[]>;
  articleComments?: Record<string, ArticleComment[]>;
  contactMessages?: ContactInquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, original] = stored.split(':');
  if (!salt || !original) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const origBuf = Buffer.from(original, 'hex');
  if (candidate.length !== origBuf.length) return false;
  return crypto.timingSafeEqual(candidate, origBuf);
}

function createDemoDatabase(): StoreDatabase {
  const demoUserId = 'usr_shoucka_demo';
  const demoAddress: Address = {
    id: 'addr_demo_1',
    title: 'منزل (تهران)',
    recipient: 'نگار تهرانی',
    phone: '09123456789',
    city: 'تهران',
    postalCode: '1433643111',
    street: 'یوسف‌آباد، خیابان اسدآبادی، کوچه دهم، پلاک ۱۴، واحد ۳',
    isDefault: true,
  };

  const demoOrders: Order[] = [
    {
      id: 'ord_1001',
      code: 'SH-1405-8421',
      createdAt: '۱۴۰۵/۰۹/۱۴',
      status: 'delivered',
      items: [
        {
          productId: 'sh-br-01',
          name: 'دستبند زنانه سنگی شوکا مدل کریزوکولا و آویز طرح گل',
          price: 1_458_000,
          image: 'src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg',
          visualType: 'image',
          colorName: 'فیروزه‌ای و طلایی',
          storage: 'سایز ۱۷ سانتی‌متر',
          quantity: 1,
        },
        {
          productId: 'sh-er-01',
          name: 'گوشواره آویز مروارید طبیعی و گره گل طلایی',
          price: 2_190_000,
          image: 'src/assets/images/prod_earrings_pearl_1797853756018.jpg',
          visualType: 'image',
          colorName: 'طلایی و مروارید سفید',
          quantity: 1,
        },
      ],
      subtotal: 3_648_000,
      discount: 0,
      shippingCost: 0,
      total: 3_648_000,
      address: demoAddress,
      paymentMethod: 'online',
    },
    {
      id: 'ord_1002',
      code: 'SH-1405-8954',
      createdAt: '۱۴۰۵/۰۹/۲۲',
      status: 'shipped',
      items: [
        {
          productId: 'sh-br-08',
          name: 'دستبند مردانه سنگ حدید مدل نبض جسارت',
          price: 1_762_500,
          image: 'src/assets/images/prod_bracelet_mens_stone_1797853727602.jpg',
          visualType: 'image',
          colorName: 'بنفش متالیک',
          storage: 'سایز ۱۹',
          quantity: 1,
        },
      ],
      subtotal: 1_762_500,
      discount: 0,
      shippingCost: 75_000,
      total: 1_837_500,
      address: demoAddress,
      paymentMethod: 'online',
    },
  ];

  const demoTickets: SupportTicket[] = [
    {
      id: 'tkt_1',
      subject: 'درخواست تغییر سایز و شناسنامه اصالت سنگ',
      orderCode: 'SH-1405-8421',
      category: 'warranty',
      status: 'answered',
      createdAt: '۱۴۰۵/۰۹/۱۵',
      message: 'سلام، امکان ارسال کارت اصالت سنگ کریزوکولا به همراه بسته‌بندی کادویی هست؟',
      reply:
        'سلام سرکار خانم تهرانی؛ شناسنامه اصالت سنگ طبیعی و کارت راهنمای نگهداری در تمامی بسته‌های کادویی شوکا قرار داده می‌شود.',
    },
  ];

  return {
    users: {
      [demoUserId]: {
        id: demoUserId,
        passwordHash: hashPassword('Shoucka1234'),
        profile: {
          id: demoUserId,
          name: 'نگار تهرانی',
          phone: '09123456789',
          email: 'negar@shoucka.com',
          nationalCode: '0018459213',
          clubPoints: 520,
          tier: 'طلایی',
          wishlistIds: ['sh-rg-01', 'sh-nk-01'],
          addresses: [demoAddress],
          orders: demoOrders,
          tickets: demoTickets,
          notificationsEnabled: true,
        },
      },
    },
    sessions: {},
    reviews: structuredClone(INITIAL_REVIEWS),
    articleComments: structuredClone(INITIAL_ARTICLE_COMMENTS),
  };
}

function loadDatabase(): StoreDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const fresh = createDemoDatabase();
      fs.writeFileSync(DATA_FILE, JSON.stringify(fresh, null, 2), 'utf8');
      return fresh;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoreDatabase;
    if (!parsed.users || !parsed.sessions || !parsed.reviews) {
      throw new Error('Corrupt DB');
    }
    if (!parsed.articleComments) {
      parsed.articleComments = structuredClone(INITIAL_ARTICLE_COMMENTS);
    }
    return parsed;
  } catch {
    const fresh = createDemoDatabase();
    fs.writeFileSync(DATA_FILE, JSON.stringify(fresh, null, 2), 'utf8');
    return fresh;
  }
}

let db: StoreDatabase = loadDatabase();

function saveDatabase() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist store.json', err);
  }
}

function getAuthToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function getCurrentUser(req: express.Request): StoredUser | null {
  const token = getAuthToken(req);
  if (!token) return null;
  const userId = db.sessions[token];
  if (!userId) return null;
  return db.users[userId] ?? null;
}

function formatPersianToday(): string {
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const phone = normalizeDigits(String(req.body?.phone ?? '')).trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (name.length < 3) {
      res.status(400).json({ error: 'نام و نام خانوادگی باید حداقل ۳ حرف باشد.' });
      return;
    }
    if (!validateIranMobile(phone)) {
      res.status(400).json({ error: 'شماره موبایل معتبر نیست (مثال: 09123456789).' });
      return;
    }
    if (!validateEmail(email)) {
      res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' });
      return;
    }

    const exists = Object.values(db.users).some(
      (u) => u.profile.phone === phone || u.profile.email === email
    );
    if (exists) {
      res.status(409).json({ error: 'این شماره موبایل یا ایمیل قبلاً ثبت شده است.' });
      return;
    }

    const id = `usr_${crypto.randomBytes(6).toString('hex')}`;
    const newUser: StoredUser = {
      id,
      passwordHash: hashPassword(password),
      profile: {
        id,
        name,
        phone,
        email,
        clubPoints: 50,
        tier: 'نقره‌ای',
        wishlistIds: [],
        addresses: [],
        orders: [],
        tickets: [],
        notificationsEnabled: true,
      },
    };
    db.users[id] = newUser;
    const token = crypto.randomBytes(24).toString('hex');
    db.sessions[token] = id;
    saveDatabase();

    res.status(201).json({ token, user: newUser.profile });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const identifier = normalizeDigits(String(req.body?.identifier ?? '')).trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!identifier || !password) {
      res.status(400).json({ error: 'لطفاً شماره موبایل یا ایمیل و رمز عبور را وارد کنید.' });
      return;
    }

    const matched = Object.values(db.users).find(
      (u) =>
        u.profile.phone === identifier || u.profile.email.toLowerCase() === identifier
    );
    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({ error: 'اطلاعات ورود اشتباه است.' });
      return;
    }

    const token = crypto.randomBytes(24).toString('hex');
    db.sessions[token] = matched.id;
    saveDatabase();

    res.json({ token, user: matched.profile });
  });

  // Auth: Demo Quick Login
  app.post('/api/auth/demo', (_req, res) => {
    const demo = db.users['usr_shoucka_demo'];
    if (!demo) {
      res.status(404).json({ error: 'حساب آزمایشی در دسترس نیست.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    db.sessions[token] = demo.id;
    saveDatabase();
    res.json({ token, user: demo.profile });
  });

  // Auth: Logout
  app.post('/api/auth/logout', (req, res) => {
    const token = getAuthToken(req);
    if (token && db.sessions[token]) {
      delete db.sessions[token];
      saveDatabase();
    }
    res.json({ ok: true });
  });

  // Profile: Get current user
  app.get('/api/user/me', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'لطفاً وارد حساب کاربری شوید.' });
      return;
    }
    res.json({ user: user.profile });
  });

  // Profile: Update personal details
  app.patch('/api/user/profile', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'احراز هویت الزامی است.' });
      return;
    }
    const name = String(req.body?.name ?? user.profile.name).trim();
    const email = String(req.body?.email ?? user.profile.email).trim().toLowerCase();
    const nationalCode = normalizeDigits(String(req.body?.nationalCode ?? user.profile.nationalCode ?? '')).trim();
    const notificationsEnabled =
      typeof req.body?.notificationsEnabled === 'boolean'
        ? req.body.notificationsEnabled
        : user.profile.notificationsEnabled;

    if (name.length < 3) {
      res.status(400).json({ error: 'نام باید حداقل ۳ حرف باشد.' });
      return;
    }
    if (!validateEmail(email)) {
      res.status(400).json({ error: 'ایمیل معتبر نیست.' });
      return;
    }

    user.profile.name = name;
    user.profile.email = email;
    user.profile.nationalCode = nationalCode;
    user.profile.notificationsEnabled = notificationsEnabled;
    saveDatabase();
    res.json({ user: user.profile });
  });

  // Wishlist: Toggle
  app.post('/api/user/wishlist', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'برای ذخیره علاقه‌مندی ابتدا وارد شوید.' });
      return;
    }
    const productId = String(req.body?.productId ?? '');
    if (!PRODUCTS.some((p) => p.id === productId)) {
      res.status(404).json({ error: 'محصول یافت نشد.' });
      return;
    }
    const exists = user.profile.wishlistIds.includes(productId);
    user.profile.wishlistIds = exists
      ? user.profile.wishlistIds.filter((id) => id !== productId)
      : [...user.profile.wishlistIds, productId];
    saveDatabase();
    res.json({ user: user.profile });
  });

  // Addresses: Add
  app.post('/api/user/addresses', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'احراز هویت الزامی است.' });
      return;
    }
    const title = String(req.body?.title ?? '').trim();
    const recipient = String(req.body?.recipient ?? '').trim();
    const phone = normalizeDigits(String(req.body?.phone ?? '')).trim();
    const city = String(req.body?.city ?? '').trim();
    const postalCode = normalizeDigits(String(req.body?.postalCode ?? '')).trim();
    const street = String(req.body?.street ?? '').trim();

    if (!title || !recipient || !validateIranMobile(phone) || !city || !street) {
      res.status(400).json({ error: 'لطفاً تمام فیلدهای ضروری آدرس و شماره تماس معتبر را تکمیل کنید.' });
      return;
    }

    const newAddr: Address = {
      id: `addr_${crypto.randomBytes(4).toString('hex')}`,
      title,
      recipient,
      phone,
      city,
      postalCode: postalCode || '1900000000',
      street,
      isDefault: user.profile.addresses.length === 0 || Boolean(req.body?.isDefault),
    };

    if (newAddr.isDefault) {
      user.profile.addresses = user.profile.addresses.map((a) => ({ ...a, isDefault: false }));
    }
    user.profile.addresses = [newAddr, ...user.profile.addresses];
    saveDatabase();
    res.status(201).json({ user: user.profile });
  });

  // Addresses: Set default
  app.patch('/api/user/addresses/:id/default', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'احراز هویت الزامی است.' });
      return;
    }
    user.profile.addresses = user.profile.addresses.map((a) => ({
      ...a,
      isDefault: a.id === req.params.id,
    }));
    saveDatabase();
    res.json({ user: user.profile });
  });

  // Addresses: Delete
  app.delete('/api/user/addresses/:id', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'احراز هویت الزامی است.' });
      return;
    }
    user.profile.addresses = user.profile.addresses.filter((a) => a.id !== req.params.id);
    if (user.profile.addresses.length > 0 && !user.profile.addresses.some((a) => a.isDefault)) {
      user.profile.addresses[0].isDefault = true;
    }
    saveDatabase();
    res.json({ user: user.profile });
  });

  // Orders: Create
  app.post('/api/orders', (req, res) => {
    const user = getCurrentUser(req);
    const items = Array.isArray(req.body?.items) ? (req.body.items as CartItem[]) : [];
    const promoCode = String(req.body?.promoCode ?? '');
    const paymentMethod = req.body?.paymentMethod === 'cod' ? 'cod' : 'online';
    const rawShipping = String(req.body?.shippingMethod ?? 'express-tehran') as ShippingMethodId;
    const shippingCfg =
      SHIPPING_METHODS.find((m) => m.id === rawShipping) ?? SHIPPING_METHODS[0];
    const deliveryDateLabel = String(req.body?.deliveryDateLabel ?? '').trim() || 'امروز (۲۶ آذر)';
    const deliveryTimeSlot =
      String(req.body?.deliveryTimeSlot ?? '').trim() || 'نوبت عصر · ۱۳:۳۰ تا ۱۷:۰۰';
    const addressInput = req.body?.address as Partial<Address> | undefined;

    if (items.length === 0) {
      res.status(400).json({ error: 'سبد خرید خالی است.' });
      return;
    }
    if (
      !addressInput?.recipient?.trim() ||
      !validateIranMobile(String(addressInput?.phone ?? '')) ||
      !addressInput?.city?.trim() ||
      !addressInput?.street?.trim()
    ) {
      res.status(400).json({ error: 'مشخصات گیرنده و آدرس ارسال معتبر نیست.' });
      return;
    }

    const summary = calculateCartSummary(items, promoCode, shippingCfg.id);
    const orderAddress: Address = {
      id: addressInput.id || `addr_${crypto.randomBytes(4).toString('hex')}`,
      title: addressInput.title?.trim() || 'آدرس تحویل',
      recipient: addressInput.recipient.trim(),
      phone: normalizeDigits(String(addressInput.phone)).trim(),
      city: addressInput.city.trim(),
      postalCode: normalizeDigits(String(addressInput.postalCode ?? '1433600000')).trim(),
      street: addressInput.street.trim(),
      isDefault: false,
    };

    const order: Order = {
      id: `ord_${crypto.randomBytes(4).toString('hex')}`,
      code: `SH-1405-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: formatPersianToday(),
      status: 'processing',
      items,
      subtotal: summary.subtotal,
      discount: summary.discount,
      shippingCost: summary.shippingCost,
      total: summary.total,
      address: orderAddress,
      paymentMethod: shippingCfg.allowsCod ? paymentMethod : 'online',
      shippingMethod: shippingCfg.id,
      shippingMethodLabel: shippingCfg.label,
      deliveryDateLabel,
      deliveryTimeSlot,
    };

    if (user) {
      user.profile.orders = [order, ...user.profile.orders];
      user.profile.clubPoints += calculateEarnedPoints(summary.total);
      user.profile.tier = computeUserTier(user.profile.clubPoints);
      saveDatabase();
    }

    res.status(201).json({ order, user: user?.profile ?? null });
  });

  // Support Tickets: Create
  app.post('/api/user/tickets', (req, res) => {
    const user = getCurrentUser(req);
    if (!user) {
      res.status(401).json({ error: 'احراز هویت الزامی است.' });
      return;
    }
    const subject = String(req.body?.subject ?? '').trim();
    const message = String(req.body?.message ?? '').trim();
    const category =
      req.body?.category === 'warranty' || req.body?.category === 'order'
        ? req.body.category
        : 'technical';
    const orderCode = String(req.body?.orderCode ?? '').trim();

    if (subject.length < 4 || message.length < 10) {
      res.status(400).json({ error: 'عنوان و متن پیام تیکت را با جزئیات کافی وارد کنید.' });
      return;
    }

    const ticket: SupportTicket = {
      id: `tkt_${crypto.randomBytes(4).toString('hex')}`,
      subject,
      orderCode: orderCode || undefined,
      category,
      status: 'open',
      createdAt: formatPersianToday(),
      message,
    };
    user.profile.tickets = [ticket, ...user.profile.tickets];
    saveDatabase();
    res.status(201).json({ user: user.profile });
  });

  // Reviews: Get & Add
  app.get('/api/reviews/:productId', (req, res) => {
    res.json({ reviews: db.reviews[req.params.productId] ?? [] });
  });

  app.post('/api/reviews/:productId', (req, res) => {
    const productId = req.params.productId;
    if (!PRODUCTS.some((p) => p.id === productId)) {
      res.status(404).json({ error: 'محصول یافت نشد.' });
      return;
    }
    const user = getCurrentUser(req);
    const author = String(req.body?.author ?? user?.profile.name ?? '').trim();
    const comment = String(req.body?.comment ?? '').trim();
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating ?? 5)));

    if (author.length < 2 || comment.length < 6) {
      res.status(400).json({ error: 'لطفاً نام و متن دیدگاه (حداقل ۶ حرف) را وارد کنید.' });
      return;
    }

    const review: ProductReview = {
      id: `rev_${crypto.randomBytes(4).toString('hex')}`,
      author,
      rating,
      date: formatPersianToday(),
      comment,
      verified: Boolean(user),
    };
    const existing = db.reviews[productId] ?? [];
    db.reviews[productId] = [review, ...existing];
    saveDatabase();
    res.status(201).json({ reviews: db.reviews[productId] });
  });

  // Article Comments: Get & Add
  app.get('/api/article-comments/:articleId', (req, res) => {
    const articleId = req.params.articleId;
    const stored = db.articleComments?.[articleId];
    res.json({ comments: stored ?? INITIAL_ARTICLE_COMMENTS[articleId] ?? [] });
  });

  app.post('/api/article-comments/:articleId', (req, res) => {
    const articleId = req.params.articleId;
    if (!ARTICLES.some((a) => a.id === articleId)) {
      res.status(404).json({ error: 'مقاله یافت نشد.' });
      return;
    }
    const user = getCurrentUser(req);
    const author = String(req.body?.author ?? user?.profile.name ?? '').trim();
    const comment = String(req.body?.comment ?? '').trim();

    if (author.length < 2 || comment.length < 5) {
      res.status(400).json({ error: 'لطفاً نام و متن نظر (حداقل ۵ حرف) را وارد کنید.' });
      return;
    }

    const entry: ArticleComment = {
      id: `ac_${crypto.randomBytes(4).toString('hex')}`,
      author,
      date: formatPersianToday(),
      comment,
    };
    if (!db.articleComments) {
      db.articleComments = structuredClone(INITIAL_ARTICLE_COMMENTS);
    }
    const existing = db.articleComments[articleId] ?? INITIAL_ARTICLE_COMMENTS[articleId] ?? [];
    db.articleComments[articleId] = [entry, ...existing];
    saveDatabase();
    res.status(201).json({ comments: db.articleComments[articleId] });
  });

  // Live AJAX Product Search
  app.get('/api/products/search', (req, res) => {
    const q = String(req.query.q ?? '').trim();
    if (!q) {
      res.json({ query: '', results: [], total: 0 });
      return;
    }
    const matched = filterAndSortProducts(PRODUCTS, { query: q, sort: 'featured' });
    res.json({
      query: q,
      results: matched.slice(0, 6),
      total: matched.length,
    });
  });

  // Contact / Consultation Message
  app.post('/api/contact', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const phone = normalizeDigits(String(req.body?.phone ?? '')).trim();
    const subject = String(req.body?.subject ?? '').trim();
    const message = String(req.body?.message ?? '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'لطفاً نام و نام خانوادگی خود را وارد کنید.' });
      return;
    }
    if (!validateIranMobile(phone)) {
      res.status(400).json({ error: 'شماره تماس معتبر نیست (مثال: 09123456789).' });
      return;
    }
    if (subject.length < 3 || message.length < 8) {
      res.status(400).json({ error: 'لطفاً موضوع و متن پیام را به‌صورت کامل بنویسید.' });
      return;
    }

    const entry: ContactInquiry = {
      id: `cnt_${crypto.randomBytes(4).toString('hex')}`,
      name,
      phone,
      subject,
      message,
      createdAt: formatPersianToday(),
    };
    db.contactMessages = [entry, ...(db.contactMessages ?? [])];
    saveDatabase();
    res.status(201).json({ ok: true, id: entry.id });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shoucka server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
