import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
} from 'lucide-react';
import {
  formatToman,
  toPersianDigits,
  type Address,
  type OrderStatus,
  type Product,
  type UserProfile,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

type DashboardTab =
  | 'overview'
  | 'orders'
  | 'wishlist'
  | 'addresses'
  | 'tickets'
  | 'profile';

interface AuthAndDashboardViewProps {
  user: UserProfile | null;
  products: Product[];
  onLogin: (identifier: string, password: string) => Promise<string | null>;
  onRegister: (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<string | null>;
  onDemoLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateProfile: (payload: {
    name: string;
    email: string;
    nationalCode: string;
    notificationsEnabled: boolean;
  }) => Promise<string | null>;
  onAddAddress: (payload: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }) => Promise<string | null>;
  onSetDefaultAddress: (id: string) => Promise<void>;
  onDeleteAddress: (id: string) => Promise<void>;
  onCreateTicket: (payload: {
    subject: string;
    category: 'warranty' | 'order' | 'technical';
    orderCode?: string;
    message: string;
  }) => Promise<string | null>;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (productId: string) => void;
}

export const AuthAndDashboardView: React.FC<AuthAndDashboardViewProps> = ({
  user,
  products,
  onLogin,
  onRegister,
  onDemoLogin,
  onLogout,
  onUpdateProfile,
  onAddAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onCreateTicket,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Login form state
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  // Dashboard navigation state
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');

  // Address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrTitle, setAddrTitle] = useState('');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCity, setAddrCity] = useState('تهران');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);

  // Ticket form state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState<'warranty' | 'order' | 'technical'>('warranty');
  const [ticketOrderCode, setTicketOrderCode] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketSaved, setTicketSaved] = useState(false);

  // Profile form state
  const [profName, setProfName] = useState(user?.name ?? '');
  const [profEmail, setProfEmail] = useState(user?.email ?? '');
  const [profNational, setProfNational] = useState(user?.nationalCode ?? '');
  const [profNotify, setProfNotify] = useState(user?.notificationsEnabled ?? true);
  const [profMsg, setProfMsg] = useState<string | null>(null);
  const [profErr, setProfErr] = useState<string | null>(null);

  const syncProfileForm = (u: UserProfile) => {
    setProfName(u.name);
    setProfEmail(u.email);
    setProfNational(u.nationalCode ?? '');
    setProfNotify(u.notificationsEnabled);
  };

  if (!user) {
    const handleLoginSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setAuthLoading(true);
      const err = await onLogin(loginId, loginPass);
      setAuthLoading(false);
      if (err) setAuthError(err);
    };

    const handleRegisterSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setAuthLoading(true);
      const err = await onRegister({
        name: regName,
        phone: regPhone,
        email: regEmail,
        password: regPass,
      });
      setAuthLoading(false);
      if (err) setAuthError(err);
    };

    return (
      <div className="max-w-xl mx-auto px-4 py-8 md:py-14">
        <div className="bg-[#161411] border border-[#3D3529] rounded-3xl p-6 sm:p-9 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.7)] space-y-6">
          <div className="text-center">
            <h1 className="font-display text-2xl sm:text-3xl text-[#F5F2EB]">
              حساب کاربری شوکا
            </h1>
          </div>

          {/* Auth Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#26221C]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                authMode === 'login' ? 'bg-[#161411] text-[#F5F2EB] shadow-xs' : 'text-[#B8B0A0]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>ورود</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                authMode === 'register' ? 'bg-[#161411] text-[#F5F2EB] shadow-xs' : 'text-[#B8B0A0]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>ثبت‌نام</span>
            </button>
          </div>

          {authError && (
            <p className="text-xs text-red-300 bg-red-950/50 border border-red-800/60 rounded-xl px-3.5 py-2.5">
              {authError}
            </p>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-medium text-[#D6D0C4] mb-1.5">
                  شماره موبایل یا ایمیل
                </label>
                <input
                  id="login-id"
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="09123456789 یا email@example.com"
                  dir="ltr"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left focus:outline-none focus:border-[#B88928]"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-medium text-[#D6D0C4] mb-1.5">
                  رمز عبور
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••"
                    dir="ltr"
                    className="w-full h-11 px-3.5 pl-11 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left focus:outline-none focus:border-[#B88928]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'مخفی کردن رمز' : 'نمایش رمز'}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#8A8275] hover:text-[#D6D0C4] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[46px] rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] font-bold text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'در حال ورود...' : 'ورود به پنل کاربری'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#D6D0C4] mb-1">
                  نام و نام خانوادگی
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="مثلاً سهراب سپهری"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm focus:outline-none focus:border-[#B88928]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-medium text-[#D6D0C4] mb-1">
                    شماره موبایل
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="09123456789"
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left focus:outline-none focus:border-[#B88928]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-[#D6D0C4] mb-1">
                    ایمیل
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@example.com"
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left focus:outline-none focus:border-[#B88928]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-medium text-[#D6D0C4] mb-1">
                  رمز عبور (حداقل ۶ کاراکتر)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="••••••"
                  dir="ltr"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left focus:outline-none focus:border-[#B88928]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[46px] rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] font-bold text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'در حال ثبت‌نام...' : 'ایجاد حساب کاربری'}
              </button>
            </form>
          )}

          {/* Quick Demo User Entry */}
          <div className="pt-4 border-t border-[#2E2921]">
            <button
              type="button"
              onClick={onDemoLogin}
              className="w-full min-h-[44px] rounded-xl bg-[#2B2214] border border-[#B88928] hover:bg-[#3A2E1B] text-[#DFC27D] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>ورود سریع با حساب آزمایشی (نگار تهرانی)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'پیشخوان', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orders', label: 'سفارش‌ها', icon: <Package className="w-4 h-4" /> },
    { id: 'wishlist', label: 'علاقه‌مندی‌ها', icon: <Heart className="w-4 h-4" /> },
    { id: 'addresses', label: 'آدرس‌ها', icon: <MapPin className="w-4 h-4" /> },
    { id: 'tickets', label: 'پشتیبانی و اصالت', icon: <LifeBuoy className="w-4 h-4" /> },
    { id: 'profile', label: 'اطلاعات حساب', icon: <UserCog className="w-4 h-4" /> },
  ];

  const totalSpent = user.orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = user.orders.filter((o) => o.status !== 'delivered').length;
  const wishlistProducts = products.filter((p) => user.wishlistIds.includes(p.id));
  const filteredOrders =
    orderFilter === 'all'
      ? user.orders
      : user.orders.filter((o) => o.status === orderFilter);

  const statusLabel = (st: OrderStatus) =>
    st === 'processing'
      ? 'در حال آماده‌سازی'
      : st === 'shipped'
        ? 'ارسال شده با پیک بیمه‌شده'
        : 'تحویل شده به مشتری';

  const handleTabChange = (tabId: DashboardTab) => {
    setActiveTab(tabId);
    if (tabId === 'profile') syncProfileForm(user);
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    const err = await onAddAddress({
      title: addrTitle,
      recipient: addrRecipient,
      phone: addrPhone,
      city: addrCity,
      postalCode: addrPostal,
      street: addrStreet,
    });
    if (err) {
      setAddrError(err);
    } else {
      setAddrTitle('');
      setAddrRecipient('');
      setAddrPhone('');
      setAddrPostal('');
      setAddrStreet('');
      setShowAddrForm(false);
    }
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    setTicketSaved(false);
    const err = await onCreateTicket({
      subject: ticketSubject,
      category: ticketCategory,
      orderCode: ticketOrderCode,
      message: ticketMessage,
    });
    if (err) {
      setTicketError(err);
    } else {
      setTicketSubject('');
      setTicketOrderCode('');
      setTicketMessage('');
      setTicketSaved(true);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfMsg(null);
    setProfErr(null);
    const err = await onUpdateProfile({
      name: profName,
      email: profEmail,
      nationalCode: profNational,
      notificationsEnabled: profNotify,
    });
    if (err) setProfErr(err);
    else setProfMsg('اطلاعات حساب با موفقیت به‌روزرسانی شد.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar (Desktop) & Tab Scroller (Mobile) */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <div className="p-5 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DFC27D] to-[#966D19] text-[#0E0D0B] font-bold text-lg flex items-center justify-center shrink-0">
                {user.name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-[#F5F2EB] truncate">{user.name}</h1>
                <p className="text-xs text-[#A8A092] tabular-nums mt-0.5">{toPersianDigits(user.phone)}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#2E2921] flex items-center justify-between text-xs">
              <span className="text-[#A8A092] inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#B88928]" />
                باشگاه {user.tier}
              </span>
              <span className="font-bold text-[#DFC27D] tabular-nums">
                {toPersianDigits(user.clubPoints)} امتیاز
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav
            aria-label="منوی پنل کاربری"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar p-1.5 lg:p-2 rounded-2xl bg-[#161411] border border-[#3D3529]"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2B2214] text-[#DFC27D] border border-[#B88928] font-semibold'
                      : 'text-[#B8B0A0] hover:bg-[#26221C] border border-transparent'
                  }`}
                >
                  <span className={active ? 'text-[#B88928]' : 'text-[#8A8275]'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2.5 text-red-400 hover:bg-red-950/40 whitespace-nowrap shrink-0 cursor-pointer lg:mt-2 lg:border-t lg:border-[#2E2921]"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج از حساب</span>
            </button>
          </nav>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-[#161411] border border-[#3D3529]">
                  <p className="text-xs text-[#A8A092]">سفارش‌های فعال</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#F5F2EB] mt-2 tabular-nums">
                    {toPersianDigits(activeOrdersCount)}
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#161411] border border-[#3D3529]">
                  <p className="text-xs text-[#A8A092]">کل سفارش‌ها</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#F5F2EB] mt-2 tabular-nums">
                    {toPersianDigits(user.orders.length)}
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#161411] border border-[#3D3529]">
                  <p className="text-xs text-[#A8A092]">مجموع خرید</p>
                  <p className="text-lg sm:text-2xl font-bold text-[#F5F2EB] mt-2 tabular-nums">
                    {toPersianDigits(totalSpent.toLocaleString('fa-IR'))}{' '}
                    <span className="text-xs font-normal text-[#A8A092]">تومان</span>
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#161411] border border-[#3D3529]">
                  <p className="text-xs text-[#A8A092]">امتیاز باشگاه</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#DFC27D] mt-2 tabular-nums">
                    {toPersianDigits(user.clubPoints)}
                  </p>
                </div>
              </div>

              {/* Latest Order Tracking */}
              <div className="p-6 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#F5F2EB]">آخرین سفارش ثبت‌شده</h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders')}
                    className="text-xs font-semibold text-[#DFC27D] cursor-pointer"
                  >
                    مشاهده همه سفارش‌ها
                  </button>
                </div>

                {user.orders.length === 0 ? (
                  <p className="text-sm text-[#A8A092] py-4">
                    هنوز سفارشی ثبت نکرده‌اید. اولین خرید خود را از فروشگاه شروع کنید.
                  </p>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#1D1A16] border border-[#3D3529] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F5F2EB] tabular-nums">
                        کد سفارش: {user.orders[0].code}
                      </span>
                      <span className="text-[#A8A092]">{user.orders[0].createdAt}</span>
                      <span className="font-semibold text-[#DFC27D]">
                        {statusLabel(user.orders[0].status)}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] text-center pt-1">
                      {(['processing', 'shipped', 'delivered'] as OrderStatus[]).map((st, idx) => {
                        const orderIdx = ['processing', 'shipped', 'delivered'].indexOf(
                          user.orders[0].status
                        );
                        const done = idx <= orderIdx;
                        return (
                          <div key={st} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                done ? 'bg-[#B88928]' : 'bg-[#3D3529]'
                              }`}
                            />
                            <span className={done ? 'text-[#F5F2EB] font-medium' : 'text-[#8A8275]'}>
                              {st === 'processing'
                                ? 'آماده‌سازی'
                                : st === 'shipped'
                                  ? 'ارسال شده'
                                  : 'تحویل'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <div className="p-6 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#F5F2EB]">تاریخچه سفارش‌های من</h2>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'all', label: 'همه' },
                      { id: 'processing', label: 'در حال پردازش' },
                      { id: 'shipped', label: 'ارسال شده' },
                      { id: 'delivered', label: 'تحویل شده' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                        orderFilter === f.id
                          ? 'bg-[#CFA649] text-[#0E0D0B] font-bold'
                          : 'bg-[#26221C] text-[#D6D0C4]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-sm text-[#A8A092] py-6 text-center">
                  سفارشی در این وضعیت وجود ندارد.
                </p>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 sm:p-5 rounded-2xl bg-[#1D1A16] border border-[#3D3529] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#3D3529] text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#F5F2EB] tabular-nums">{order.code}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#A8A092]">{order.createdAt}</span>
                        </div>
                        <span className="font-semibold text-[#DFC27D]">
                          {statusLabel(order.status)}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex items-center justify-between text-xs">
                            <span className="text-[#E6E0D4]">
                              {item.name} ({item.colorName}) × {toPersianDigits(item.quantity)}
                            </span>
                            <span className="font-medium text-[#F5F2EB] tabular-nums">
                              {formatToman(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#3D3529] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#A8A092]">
                          ارسال به: {order.address.city}، {order.address.recipient}
                          {order.shippingMethodLabel ? ` · ${order.shippingMethodLabel}` : ''}
                          {order.deliveryDateLabel ? ` (${order.deliveryDateLabel})` : ''}
                        </span>
                        <span className="font-bold text-[#F5F2EB] tabular-nums">
                          مجموع پرداختی: {formatToman(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="p-6 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-5">
              <h2 className="text-lg font-bold text-[#F5F2EB]">کالاهای مورد علاقه</h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-[#A8A092] py-8 text-center">
                  لیست علاقه‌مندی‌های شما خالی است.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-[#1D1A16] border border-[#3D3529] flex items-center gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p.id)}
                        className="w-20 h-20 rounded-xl overflow-hidden bg-[#161411] shrink-0 cursor-pointer"
                      >
                        <ProductVisual visualType={p.visualType} image={p.image} alt={p.name} />
                      </button>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p.id)}
                          className="text-right block w-full cursor-pointer"
                        >
                          <h3 className="text-sm font-semibold text-[#F5F2EB] truncate">{p.name}</h3>
                        </button>
                        <p className="text-xs font-bold text-[#E6E0D4] tabular-nums">
                          {formatToman(p.price)}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onQuickAdd(p)}
                            className="px-3 py-1.5 rounded-lg bg-[#CFA649] text-[#0E0D0B] font-bold text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>خرید</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(p.id)}
                            aria-label={`حذف ${p.name} از علاقه‌مندی`}
                            className="px-2.5 py-1.5 rounded-lg border border-[#3D3529] text-[11px] text-[#B8B0A0] hover:text-red-400 cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="p-6 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#F5F2EB]">آدرس‌های تحویل سفارش</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#CFA649] text-[#0E0D0B] font-bold text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>افزودن آدرس جدید</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddressSubmit}
                  className="p-4 sm:p-5 rounded-2xl bg-[#1D1A16] border border-[#B88928] space-y-3"
                >
                  {addrError && (
                    <p className="text-xs text-red-300 bg-red-950/50 border border-red-800/60 rounded-xl px-3 py-2">
                      {addrError}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="addr-title" className="block text-xs text-[#B8B0A0] mb-1">
                        عنوان آدرس
                      </label>
                      <input
                        id="addr-title"
                        type="text"
                        value={addrTitle}
                        onChange={(e) => setAddrTitle(e.target.value)}
                        placeholder="مثلاً محل کار"
                        className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-rec" className="block text-xs text-[#B8B0A0] mb-1">
                        نام تحویل‌گیرنده
                      </label>
                      <input
                        id="addr-rec"
                        type="text"
                        value={addrRecipient}
                        onChange={(e) => setAddrRecipient(e.target.value)}
                        placeholder="نام کامل"
                        className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-phone" className="block text-xs text-[#B8B0A0] mb-1">
                        شماره موبایل
                      </label>
                      <input
                        id="addr-phone"
                        type="tel"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="09123456789"
                        dir="ltr"
                        className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs text-left"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="addr-city" className="block text-xs text-[#B8B0A0] mb-1">
                        شهر
                      </label>
                      <input
                        id="addr-city"
                        type="text"
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-postal" className="block text-xs text-[#B8B0A0] mb-1">
                        کد پستی ۱۰ رقمی
                      </label>
                      <input
                        id="addr-postal"
                        type="text"
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        dir="ltr"
                        className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs text-left"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="addr-street" className="block text-xs text-[#B8B0A0] mb-1">
                      نشانی کامل پستی
                    </label>
                    <input
                      id="addr-street"
                      type="text"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="خیابان، کوچه، پلاک، طبقه..."
                      className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 rounded-xl bg-[#CFA649] text-[#0E0D0B] text-xs font-bold cursor-pointer"
                    >
                      ذخیره آدرس
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddrForm(false)}
                      className="min-h-[40px] px-4 rounded-xl border border-[#3D3529] text-xs text-[#B8B0A0] cursor-pointer"
                    >
                      انصراف
                    </button>
                  </div>
                </form>
              )}

              {user.addresses.length === 0 ? (
                <p className="text-sm text-[#A8A092] py-6 text-center">
                  هنوز آدرسی ثبت نکرده‌اید.
                </p>
              ) : (
                <div className="space-y-3">
                  {user.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 rounded-2xl bg-[#1D1A16] border border-[#3D3529] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F2EB]">
                          <span>{addr.title}</span>
                          {addr.isDefault && (
                            <span className="text-xs text-[#DFC27D]">· پیش‌فرض</span>
                          )}
                        </div>
                        <p className="text-xs text-[#B8B0A0]">
                          {addr.city} — {addr.street}
                        </p>
                        <p className="text-[11px] text-[#A8A092] tabular-nums">
                          گیرنده: {addr.recipient} · تماس: {toPersianDigits(addr.phone)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => onSetDefaultAddress(addr.id)}
                            className="px-3 py-1.5 rounded-lg border border-[#B88928] bg-[#161411] text-[11px] font-medium text-[#DFC27D] cursor-pointer"
                          >
                            تنظیم پیش‌فرض
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteAddress(addr.id)}
                          aria-label={`حذف آدرس ${addr.title}`}
                          className="p-2 rounded-lg border border-[#3D3529] bg-[#161411] text-[#A8A092] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="p-6 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-6">
              <h2 className="text-lg font-bold text-[#F5F2EB]">پشتیبانی و خدمات اصالت</h2>

              <form
                onSubmit={handleTicketSubmit}
                className="p-4 sm:p-5 rounded-2xl bg-[#1D1A16] border border-[#3D3529] space-y-3"
              >
                <h3 className="text-sm font-semibold text-[#F5F2EB]">ارسال درخواست جدید</h3>
                {ticketError && (
                  <p className="text-xs text-red-300 bg-red-950/50 border border-red-800/60 rounded-xl px-3 py-2">
                    {ticketError}
                  </p>
                )}
                {ticketSaved && (
                  <p className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-700/60 rounded-xl px-3 py-2">
                    تیکت شما ثبت شد. کارشناسان شوکا در کوتاه‌ترین زمان پاسخ می‌دهند.
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label htmlFor="tkt-cat" className="block text-xs text-[#B8B0A0] mb-1">
                      بخش مربوطه
                    </label>
                    <select
                      id="tkt-cat"
                      value={ticketCategory}
                      onChange={(e) =>
                        setTicketCategory(e.target.value as 'warranty' | 'order' | 'technical')
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                    >
                      <option value="warranty">اصالت و شناسنامه سنگ</option>
                      <option value="order">پیگیری سفارش</option>
                      <option value="technical">مشاوره سایز و نگهداری</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="tkt-sub" className="block text-xs text-[#B8B0A0] mb-1">
                      موضوع درخواست
                    </label>
                    <input
                      id="tkt-sub"
                      type="text"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="مثلاً مشاوره انتخاب سایز دستبند یا بسته‌بندی هدیه"
                      className="w-full h-10 px-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="tkt-msg" className="block text-xs text-[#B8B0A0] mb-1">
                    شرح درخواست
                  </label>
                  <textarea
                    id="tkt-msg"
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="توضیحات یا شماره سفارش خود را بنویسید..."
                    className="w-full p-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-xl bg-[#CFA649] text-[#0E0D0B] font-bold text-xs font-semibold cursor-pointer"
                >
                  ثبت تیکت پشتیبانی
                </button>
              </form>

              <div className="space-y-3">
                {user.tickets.length === 0 ? (
                  <p className="text-sm text-[#A8A092] text-center py-4">
                    درخواست پشتیبانی فعالی وجود ندارد.
                  </p>
                ) : (
                  user.tickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-[#1D1A16] border border-[#3D3529] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#F5F2EB]">{t.subject}</span>
                        <span className="text-[#DFC27D] font-medium">
                          {t.status === 'answered' ? 'پاسخ داده شده' : 'در حال بررسی'} · {t.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-[#D6D0C4] leading-relaxed">{t.message}</p>
                      {t.reply && (
                        <div className="p-3 rounded-xl bg-[#161411] border border-[#3D3529] text-xs text-[#D6D0C4]">
                          <span className="font-semibold text-[#DFC27D]">پاسخ کارشناس: </span>
                          {t.reply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <form
              onSubmit={handleProfileSave}
              className="p-6 rounded-3xl bg-[#161411] border border-[#3D3529] space-y-4"
            >
              <h2 className="text-lg font-bold text-[#F5F2EB]">ویرایش اطلاعات حساب کاربری</h2>

              {profErr && (
                <p className="text-xs text-red-300 bg-red-950/50 border border-red-800/60 rounded-xl px-3 py-2">
                  {profErr}
                </p>
              )}
              {profMsg && (
                <p className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-700/60 rounded-xl px-3 py-2 inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{profMsg}</span>
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs text-[#B8B0A0] mb-1">
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prof-email" className="block text-xs text-[#B8B0A0] mb-1">
                    ایمیل
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={profEmail}
                    onChange={(e) => setProfEmail(e.target.value)}
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left"
                  />
                </div>
                <div>
                  <label htmlFor="prof-national" className="block text-xs text-[#B8B0A0] mb-1">
                    کد ملی (برای صدور فاکتور رسمی)
                  </label>
                  <input
                    id="prof-national"
                    type="text"
                    value={profNational}
                    onChange={(e) => setProfNational(e.target.value)}
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-sm text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1">شماره موبایل تاییدشده</label>
                  <input
                    type="text"
                    readOnly
                    value={toPersianDigits(user.phone)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#26221C] border border-[#3D3529] text-sm text-[#B8B0A0]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#D6D0C4] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={profNotify}
                  onChange={(e) => setProfNotify(e.target.checked)}
                  className="accent-[#B88928] w-4 h-4"
                />
                <span>دریافت پیامک وضعیت سفارش و موجودی پرچمداران جدید</span>
              </label>

              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-xl bg-[#CFA649] hover:bg-[#DFC27D] text-[#0E0D0B] font-bold text-sm font-semibold cursor-pointer"
              >
                ذخیره تغییرات
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
