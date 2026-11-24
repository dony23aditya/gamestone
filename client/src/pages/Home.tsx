import { useEffect, useMemo, useState, type ComponentType, type FormEvent } from "react";
import { useLocation } from "wouter";
import { startLogin } from "@/const";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  CircleCheckBig,
  CircleDollarSign,
  Clock3,
  Copy,
  CreditCard,
  Gamepad2,
  Landmark,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  TicketPercent,
  Trash2,
  TrendingUp,
  UserRound,
  Wallet,
  WalletCards,
  X,
  Zap,
  type LucideProps,
} from "lucide-react";

type IconType = ComponentType<LucideProps>;
type ProductCategory = "game" | "pulsa" | "data" | "voucher";
type OrderStatus = "PENDING PAYMENT" | "PROCESSING" | "SUCCESS" | "FAILED";
type AccessMode = "user" | "admin";

type Product = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  provider: string;
  costPrice: number;
  price: number;
  oldPrice: number | null;
  tag: string | null;
  meta: string;
  image: string | null;
  accent: string;
  badgeTone: "amber" | "cyan" | "lime" | null;
  active: number;
};

type Order = {
  id: number;
  orderNumber: string;
  userId: number;
  productId: number;
  productTitle: string;
  productSubtitle: string;
  recipient: string;
  serverId: string | null;
  paymentMethod: string;
  productAmount: number;
  serviceFee: number;
  totalAmount: number;
  status: OrderStatus;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type Deposit = {
  id: number;
  depositNumber: string;
  userId: number;
  method: "VA" | "QRIS" | "TRANSFER";
  amount: number;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  note: string | null;
  createdAt: Date;
};

type LedgerEntry = {
  id: number;
  direction: "CREDIT" | "DEBIT";
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  reason: string;
  referenceId: string | null;
  note: string | null;
  createdAt: Date;
};

type AdminUser = {
  id: number;
  name: string | null;
  email: string | null;
  role: "user" | "admin";
  accountType: "customer" | "agent";
  status: "active" | "suspended";
  balance: number;
  createdAt: Date;
};

type AuthUser = {
  id: number;
  name: string | null;
  email: string | null;
  role: "user" | "admin";
  accountType: "customer" | "agent";
  balance: number;
  loginMethod: string | null;
};

const money = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const shortMoney = (value: number) =>
  `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)}`;

function getErrorMessage(error: unknown, fallback = "Terjadi kesalahan. Coba lagi.") {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function initials(name: string | null | undefined) {
  return (name ?? "User")
    .split(" ")
    .map(part => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src="/branding/gamestone-logo-transparent.png"
        alt="GameStone"
        className={compact ? "brand-logo brand-logo-compact" : "brand-logo"}
      />
    </div>
  );
}

function StatusPill({ status }: { status: OrderStatus }) {
  const config = {
    "PENDING PAYMENT": { className: "pill-amber", icon: Clock3 },
    PROCESSING: { className: "pill-cyan", icon: RefreshCw },
    SUCCESS: { className: "pill-lime", icon: CircleCheckBig },
    FAILED: { className: "pill-rose", icon: X },
  }[status];
  const Icon = config.icon;
  return <span className={`status-pill ${config.className}`}><Icon size={13} />{status}</span>;
}

function Header({
  location,
  navigate,
  user,
  onLogin,
  onLogout,
}: {
  location: string;
  navigate: (path: string) => void;
  user: AuthUser | null;
  onLogin: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const isAdmin = location.startsWith("/admin") || user?.role === "admin";
  const isAgent = user?.accountType === "agent" && user.role === "user";
  const navItems = isAdmin
    ? [
        { label: "Overview", path: "/admin" },
        { label: "Produk", path: "/admin/products" },
        { label: "Transaksi", path: "/admin/orders" },
      ]
    : isAgent ? [
        { label: "Dashboard loket", path: "/agent" },
        { label: "Transaksi PPOB", path: "/transactions" },
        { label: "Deposit", path: "/deposit" },
      ] : [
        { label: "Game", path: "/games" },
        { label: "Pulsa", path: "/pulsa" },
        { label: "Paket data", path: "/data" },
        { label: "Voucher", path: "/voucher" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#07101f]/90 backdrop-blur-xl">
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <button onClick={() => navigate(isAdmin ? "/admin" : "/")} aria-label="Kembali ke beranda" className="shrink-0">
          <Logo />
        </button>
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map(item => (
            <button key={item.path} onClick={() => navigate(item.path)} className={`nav-link ${location === item.path ? "nav-link-active" : ""}`}>
              {item.label}
            </button>
          ))}
          {!isAdmin && user && (
            <button onClick={() => navigate(isAgent ? "/agent" : "/dashboard")} className={`nav-link ${location === (isAgent ? "/agent" : "/dashboard") ? "nav-link-active" : ""}`}>{isAgent ? "Dashboard loket" : "Dashboard"}</button>
          )}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          {user ? (
            <>
              <button onClick={() => navigate(user.role === "admin" ? "/admin" : user.accountType === "agent" ? "/agent" : "/dashboard")} className="balance-chip">
                <WalletCards size={16} /><span className="hidden xl:inline">{user.name ?? "Akun"}</span><strong>{shortMoney(user.balance)}</strong>
              </button>
              <button onClick={onLogout} className="button-quiet"><LogOut size={15} /> Keluar</button>
            </>
          ) : (
            <button onClick={onLogin} className="button-primary"><LogIn size={15} /> Masuk</button>
          )}
        </div>
        <button className="rounded-xl border border-white/10 p-2 text-slate-300 lg:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/[0.07] px-4 pb-4 pt-2 lg:hidden">
          <div className="container flex flex-col gap-1">
            {navItems.map(item => <button key={item.path} onClick={() => { navigate(item.path); setOpen(false); }} className="nav-link-mobile">{item.label}<ArrowRight size={15} /></button>)}
            {user && !isAdmin && <button onClick={() => { navigate(isAgent ? "/agent" : "/dashboard"); setOpen(false); }} className="nav-link-mobile">{isAgent ? "Dashboard loket" : "Dashboard"}<ArrowRight size={15} /></button>}
            {user ? <button onClick={onLogout} className="button-quiet mt-3 w-full"><LogOut size={15} /> Keluar</button> : <button onClick={onLogin} className="button-primary mt-3 w-full"><LogIn size={15} /> Masuk ke akun</button>}
          </div>
        </div>
      )}
    </header>
  );
}

function AccessPage({
  initialMode,
  toast,
  onSuccess,
  onBack,
  singleLogin = false,
}: {
  initialMode: AccessMode;
  toast: (message: string) => void;
  onSuccess: (user: AuthUser) => void;
  onBack: () => void;
  singleLogin?: boolean;
}) {
  const [mode, setMode] = useState<AccessMode>(initialMode);
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"customer" | "agent">("customer");
  const registerMutation = trpc.auth.register.useMutation();
  const loginMutation = trpc.auth.login.useMutation();
  const utils = trpc.useUtils();
  const busy = registerMutation.isPending || loginMutation.isPending;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const result = registering
        ? await registerMutation.mutateAsync({ name, email, password, accountType })
        : await loginMutation.mutateAsync({ email, password, mode: singleLogin ? undefined : mode });
      await utils.auth.me.invalidate();
      onSuccess(result as AuthUser);
    } catch (error) {
      toast(getErrorMessage(error));
    }
  };

  const googleLogin = () => {
    try {
      localStorage.setItem("gamestone-pending-role", mode);
      startLogin();
    } catch (error) {
      toast(getErrorMessage(error, "Login Google belum dikonfigurasi di environment ini."));
    }
  };

  return (
    <main className="container flex min-h-[680px] items-center justify-center pb-20 pt-12">
      <section className="panel-card w-full max-w-lg p-6 sm:p-8">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-xs text-slate-400 hover:text-white"><ArrowRight size={14} className="rotate-180" /> Kembali ke storefront</button>
        <div className="mb-7"><p className="eyebrow">AKSES GAMESTONE</p><h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">Masuk untuk mulai top up.</h1><p className="mt-2 text-sm leading-6 text-slate-400">Pilih akses sesuai kebutuhan. Order dan histori akan tersimpan di akunmu.</p></div>
        {!singleLogin && <div className="access-mode-grid">
          <button onClick={() => { setMode("user"); setRegistering(false); }} className={`access-mode ${mode === "user" ? "access-mode-active" : ""}`}><UserRound size={18} /><span><b>User</b><small>Top up & histori</small></span></button>
          <button onClick={() => { setMode("admin"); setRegistering(false); }} className={`access-mode ${mode === "admin" ? "access-mode-active" : ""}`}><Settings2 size={18} /><span><b>Admin</b><small>Kelola katalog & order</small></span></button>
        </div>
        }
        <button onClick={googleLogin} className="google-login mt-5"><span className="google-g">G</span>{mode === "admin" ? "Masuk Admin dengan Google" : "Masuk dengan akun Google"}</button>
        <div className="access-divider"><span>atau gunakan akun email</span></div>
        {mode === "admin" && <div className="access-note"><ShieldCheck size={15} /> Admin Google mengikuti role admin dari akun owner platform. Akun User tidak dapat membuka console admin.</div>}
        <form onSubmit={submit} className="space-y-4">
          {registering && <><div><label className="field-label">Nama lengkap</label><Input value={name} onChange={event => setName(event.target.value)} placeholder="Nama kamu" className="form-input" /></div><div><label className="field-label">Tipe akun</label><select value={accountType} onChange={event => setAccountType(event.target.value as typeof accountType)} className="form-input"><option value="customer">Pelanggan</option><option value="agent">Agen / Loket</option></select></div></>}
          <div><label className="field-label">Email</label><Input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="nama@email.com" className="form-input" /></div>
          <div><label className="field-label">Password <span>{registering ? "Min. 8 karakter" : ""}</span></label><Input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Masukkan password" className="form-input" /></div>
          <button disabled={busy} className="button-primary button-large w-full justify-center">{busy ? <><RefreshCw size={16} className="animate-spin" /> Memproses...</> : registering ? <><Plus size={16} /> Buat akun User</> : <><LogIn size={16} /> Masuk sebagai {mode === "admin" ? "Admin" : "User"}</>}</button>
        </form>
        {mode === "user" && <button onClick={() => setRegistering(!registering)} className="mt-5 w-full text-center text-xs text-cyan-300 hover:text-cyan-200">{registering ? "Sudah punya akun? Masuk di sini" : "Belum punya akun? Registrasi dengan email"}</button>}
      </section>
    </main>
  );
}

function ProductCard({ product, onSelect }: { product: Product; onSelect: (product: Product) => void }) {
  return (
    <button onClick={() => onSelect(product)} className="product-card group text-left">
      <div className={`product-art bg-gradient-to-br ${product.accent}`}>
        {product.image ? <img src={product.image} alt={product.subtitle} className="product-image" /> : <Gamepad2 size={28} strokeWidth={1.7} />}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2"><div><p className="font-semibold leading-tight text-white">{product.title}</p><p className="mt-1 text-xs text-slate-400">{product.subtitle}</p></div>{product.tag && <span className={`mini-tag ${product.badgeTone === "cyan" ? "mini-tag-cyan" : product.badgeTone === "lime" ? "mini-tag-lime" : ""}`}>{product.tag}</span>}</div>
      <div className="mt-4 flex items-end justify-between gap-2"><div><p className="font-display text-[17px] font-semibold tracking-tight text-white">{money.format(product.price)}</p>{product.oldPrice && <p className="text-[11px] text-slate-500 line-through">{money.format(product.oldPrice)}</p>}</div><span className="product-arrow"><ArrowRight size={16} /></span></div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500"><ShieldCheck size={13} className="text-cyan-300/80" />{product.meta}</p>
    </button>
  );
}

function Storefront({
  location,
  products,
  loading,
  query,
  setQuery,
  onSelect,
  navigate,
}: {
  location: string;
  products: Product[];
  loading: boolean;
  query: string;
  setQuery: (value: string) => void;
  onSelect: (product: Product) => void;
  navigate: (path: string) => void;
}) {
  const contentQuery = trpc.content.useQuery();
  const siteContent = Object.fromEntries((contentQuery.data ?? []).map(item => [item.contentKey, item.value]));
  const category = location === "/games" ? "game" : location === "/pulsa" ? "pulsa" : location === "/data" ? "data" : location === "/voucher" ? "voucher" : "all";
  const filtered = products.filter(product => (category === "all" || product.category === category) && `${product.title} ${product.subtitle} ${product.provider}`.toLowerCase().includes(query.toLowerCase()));
  const categories = [
    { id: "game", label: "Voucher game", desc: "MLBB, FF, PUBG & lainnya", icon: Gamepad2, route: "/games" },
    { id: "pulsa", label: "Pulsa", desc: "Semua operator, 24/7", icon: Smartphone, route: "/pulsa" },
    { id: "data", label: "Paket data", desc: "Kuota harian & bulanan", icon: Zap, route: "/data" },
    { id: "voucher", label: "Voucher digital", desc: "Gift card & wallet", icon: TicketPercent, route: "/voucher" },
  ];
  return (
    <main>
      {category === "all" && <section className="container pt-10 sm:pt-16"><div className="hero-panel hero-banner-panel overflow-hidden"><button onClick={() => navigate("/games")} className="hero-banner-link" aria-label="Mulai top up sekarang"><img src={siteContent.heroBanner || "/media/SpandukTopUpGameDinamis.png"} alt={siteContent.heroBannerAlt || "GameStone Top Up Game Favoritmu"} className="hero-banner-image" /></button></div></section>}
      {category === "all" && <section className="container mt-14"><div className="section-row"><div><p className="eyebrow">{siteContent.announcement || "PILIH KEBUTUHANMU"}</p><h2 className="mt-2 font-display text-[25px] font-semibold text-white">Satu klik, langsung beres.</h2></div></div><div className="category-grid">{categories.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => navigate(item.route)} className="category-card"><span className="category-icon"><Icon size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">{item.label}</span><span className="mt-1 block text-xs leading-5 text-slate-400">{item.desc}</span><span className="category-link">Lihat produk <ArrowRight size={14} /></span></button>; })}</div></section>}
      <section className="container mt-14 pb-16 sm:mt-20"><div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"><div><p className="eyebrow">{category === "all" ? "PRODUK TERSEDIA" : "KATALOG DATABASE"}</p><h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">{category === "game" ? "Voucher game" : category === "pulsa" ? "Pulsa semua operator" : category === "data" ? "Paket data pilihan" : category === "voucher" ? "Voucher digital" : "Produk top up pilihan"}</h1><p className="mt-2 text-sm text-slate-400">{siteContent.catalogIntro || "Harga dan gambar produk dibaca dari katalog admin."}</p></div><div className="search-box"><Search size={17} /><Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari produk..." /></div></div><div className="catalog-toolbar"><div className="flex flex-wrap gap-2">{[{ id: "all", label: "Semua", route: "/" }, ...categories.map(item => ({ id: item.id, label: item.label, route: item.route }))].map(item => <button key={item.id} onClick={() => navigate(item.route)} className={`filter-chip ${((category === "all" && item.id === "all") || category === item.id) ? "filter-chip-active" : ""}`}>{item.label}</button>)}</div><span className="text-xs text-slate-500">{filtered.length} produk tersedia</span></div>{loading ? <div className="empty-state"><RefreshCw className="animate-spin" size={26} /><p>Memuat katalog...</p></div> : <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product} onSelect={onSelect} />)}</div>}{!loading && filtered.length === 0 && <div className="empty-state"><Search size={28} /><p>Produk tidak ditemukan</p><span>Admin dapat menambahkan produk dari dashboard.</span></div>}</section>
      {category === "all" && <section className="container pb-20"><div className="provider-strip"><div><p className="eyebrow">KATALOG & PROVIDER</p><h2 className="mt-2 font-display text-[24px] font-semibold tracking-[-0.04em] text-white">Brand yang familiar, alur yang ringkas.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">{siteContent.providerNote || "Logo game pada katalog memakai aset produk yang dikelola admin."}</p></div><div className="provider-visuals"><div className="provider-visual-card"><img src="/media/operators.webp" alt="Logo operator Indonesia" /><span><b>Operator</b><small>Telkomsel · XL · Indosat</small></span></div><div className="provider-visual-card"><img src="/media/digiflazz.png" alt="Logo supplier digital" /><span><b>Supplier API</b><small>Adapter simulator aktif</small></span></div></div></div></section>}
    </main>
  );
}

function Checkout({ product, user, navigate, toast, onCreated }: { product: Product | null; user: AuthUser; navigate: (path: string) => void; toast: (message: string) => void; onCreated: (order: Order) => void }) {
  const [recipient, setRecipient] = useState("");
  const [serverId, setServerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const mutation = trpc.orders.create.useMutation();
  if (!product) return <main className="container py-20"><div className="empty-state"><Package size={30} /><p>Produk belum dipilih.</p><button onClick={() => navigate("/games")} className="button-primary mt-4">Pilih produk</button></div></main>;
  const isGame = product.category === "game";
  const total = product.price + 1500;
  const pay = async () => {
    if (!recipient.trim()) { toast(isGame ? "Isi User ID terlebih dahulu." : "Isi nomor tujuan terlebih dahulu."); return; }
    try {
      const order = await mutation.mutateAsync({ productId: product.id, recipient: recipient.trim(), serverId: serverId.trim() || undefined, paymentMethod: paymentMethod as "QRIS" | "VA" | "E-WALLET" | "SALDO" });
      onCreated(order as Order);
      navigate("/invoice");
    } catch (error) { toast(getErrorMessage(error)); }
  };
  return <main className="container pb-20 pt-9 sm:pt-14"><div className="mb-8 flex items-center justify-between"><div><button onClick={() => navigate("/games")} className="mb-3 flex items-center gap-2 text-xs text-slate-500"><ArrowRight size={13} className="rotate-180" /> Kembali ke katalog</button><p className="eyebrow">CHECKOUT ORDER</p><h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">Selesaikan pesanan</h1><p className="mt-2 text-sm text-slate-400">Masuk sebagai {user.name ?? user.email ?? "User"}. Order akan tersimpan ke histori.</p></div><span className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><ShieldCheck size={15} className="text-lime-300" /> Session aman</span></div><div className="checkout-steps"><span className="step-done"><Check size={13} /> Pilih produk</span><span className="step-active"><span>2</span> Detail pesanan</span><span><span>3</span> Status order</span></div><div className="checkout-layout"><section className="panel-card p-5 sm:p-7"><div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-5"><div><p className="eyebrow">PRODUK PILIHAN</p><h2 className="mt-2 text-lg font-semibold text-white">{product.title}</h2><p className="mt-1 text-sm text-slate-400">{product.subtitle} · {product.provider}</p></div><div className={`product-art product-art-small bg-gradient-to-br ${product.accent}`}>{product.image ? <img src={product.image} alt={product.subtitle} className="product-image" /> : <Gamepad2 size={23} />}</div></div><div className="mt-6"><p className="section-label">01 — DETAIL PENERIMA</p><label className="field-label">{isGame ? "User ID" : "Nomor tujuan"}<span>Wajib</span></label><Input value={recipient} onChange={event => setRecipient(event.target.value)} placeholder={isGame ? "Contoh: 123456789" : "Contoh: 0812 3456 7890"} className="form-input" />{isGame && <><label className="field-label mt-5">Server ID <em>Opsional</em></label><Input value={serverId} onChange={event => setServerId(event.target.value)} placeholder="Contoh: 1234" className="form-input" /></>}</div><div className="mt-8"><p className="section-label">02 — METODE PEMBAYARAN</p><div className="payment-grid">{[{ id: "QRIS", label: "QRIS", desc: "Simulator pembayaran", icon: QrCode }, { id: "VA", label: "Virtual account", desc: "BCA, BNI, BRI", icon: Landmark }, { id: "E-WALLET", label: "E-wallet", desc: "GoPay, OVO, DANA", icon: Wallet }, { id: "SALDO", label: "Saldo akun", desc: shortMoney(user.balance), icon: WalletCards }].map(method => { const Icon = method.icon; return <button key={method.id} onClick={() => setPaymentMethod(method.id)} className={`payment-option ${paymentMethod === method.id ? "payment-option-active" : ""}`}><Icon size={19} /><span><b>{method.label}</b><small>{method.desc}</small></span>{paymentMethod === method.id && <Check size={15} className="ml-auto text-cyan-300" />}</button>; })}</div></div></section><aside className="checkout-summary"><div className="panel-card overflow-hidden"><div className="summary-head"><span>RINGKASAN ORDER</span><span className="summary-secure"><ShieldCheck size={13} /> Aman</span></div><div className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-white">{product.title}</p><p className="mt-1 text-xs text-slate-500">{product.subtitle}</p></div><span className="font-display text-sm font-semibold text-white">{money.format(product.price)}</span></div><div className="summary-line mt-5"><span>Harga produk</span><b>{money.format(product.price)}</b></div><div className="summary-line"><span>Biaya layanan</span><b>{money.format(1500)}</b></div><div className="summary-total"><span>Total order</span><b>{money.format(total)}</b></div><button disabled={mutation.isPending} onClick={pay} className="button-primary button-large mt-5 w-full justify-center">{mutation.isPending ? <><RefreshCw size={16} className="animate-spin" /> Membuat order...</> : <>Buat order top up <ArrowRight size={16} /></>}</button><p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-slate-500"><Clock3 size={13} className="mt-0.5 shrink-0" /> Simulator akan memperbarui status order secara bertahap. Payment gateway live belum terhubung.</p></div></div></aside></div></main>;
}

function Invoice({ orderNumber, navigate }: { orderNumber: string | null; navigate: (path: string) => void }) {
  const query = trpc.orders.get.useQuery({ orderNumber: orderNumber ?? "unknown" }, { enabled: Boolean(orderNumber), refetchInterval: orderNumber ? 1000 : false });
  const order = query.data as Order | null | undefined;
  if (!orderNumber) return <main className="container py-20"><div className="empty-state"><ReceiptText size={30} /><p>Belum ada order aktif.</p><button onClick={() => navigate("/games")} className="button-primary mt-4">Top up sekarang</button></div></main>;
  return <main className="container pb-20 pt-12"><div className="mx-auto max-w-2xl"><div className="mb-8 text-center"><span className="success-orbit"><CircleCheckBig size={28} /></span><p className="eyebrow mt-5">ORDER TERSIMPAN</p><h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">Status top up kamu.</h1><p className="mt-2 text-sm leading-6 text-slate-400">Nomor order tersimpan dan dapat dilihat dari dashboard.</p></div><div className="panel-card overflow-hidden"><div className="invoice-top"><div><p className="text-xs text-slate-400">NOMOR TRANSAKSI</p><p className="mt-1 font-display text-lg font-semibold text-white">{orderNumber}</p></div><button onClick={() => navigator.clipboard?.writeText(orderNumber)} className="button-quiet"><Copy size={14} /> Salin</button></div>{query.isLoading ? <div className="p-8 text-center text-sm text-slate-400"><RefreshCw className="mx-auto mb-3 animate-spin" /> Membaca status...</div> : order ? <div className="p-6 sm:p-8"><div className="invoice-status"><div><p className="text-sm font-semibold text-white">{order.productTitle} · {order.productSubtitle}</p><p className="mt-1 text-xs text-slate-500">Tujuan {order.recipient}{order.serverId ? ` · Server ${order.serverId}` : ""}</p></div><StatusPill status={order.status} /></div><div className="invoice-lines mt-7"><div><span>Harga produk</span><b>{money.format(order.productAmount)}</b></div><div><span>Biaya layanan</span><b>{money.format(order.serviceFee)}</b></div><div className="invoice-total"><span>Total</span><b>{money.format(order.totalAmount)}</b></div></div><div className="invoice-note mt-7"><ShieldCheck size={17} /><div><p className="text-sm font-medium text-white">Fulfillment simulator</p><p className="mt-1 text-xs leading-5 text-slate-400">{order.note ?? "Status order akan diperbarui."}</p></div></div><div className="mt-7 flex flex-col gap-2 sm:flex-row"><button onClick={() => navigate("/dashboard")} className="button-primary button-large flex-1">Ke dashboard <ArrowRight size={16} /></button><button onClick={() => navigate("/games")} className="button-quiet button-large flex-1 justify-center">Top up lagi</button></div></div> : <div className="p-8 text-center text-sm text-rose-300">Order tidak ditemukan.</div>}</div></div></main>;
}

function CustomerDashboard({ user, location, navigate }: { user: AuthUser; location: string; navigate: (path: string) => void }) {
  const ordersQuery = trpc.orders.mine.useQuery(undefined, { refetchInterval: 2500 });
  const orders = (ordersQuery.data ?? []) as Order[];
  const nav = [{ path: "/dashboard", label: "Overview", icon: LayoutDashboard }, { path: "/transactions", label: "Transaksi", icon: Smartphone }, { path: "/history", label: "Riwayat transaksi", icon: ReceiptText }, { path: "/deposit", label: "Deposit saldo", icon: WalletCards }, { path: "/mutations", label: "Mutasi saldo", icon: CreditCard }, { path: "/profile", label: "Profil akun", icon: UserRound }];
  const total = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const success = orders.filter(order => order.status === "SUCCESS").length;
  const activeLabel = nav.find(item => item.path === location)?.label ?? "Overview";
  return <main className="container pb-20 pt-9 sm:pt-12"><div className="dashboard-layout"><aside className="dashboard-sidebar"><div className="dashboard-user"><div className="avatar avatar-cyan">{initials(user.name)}</div><div><p className="text-sm font-semibold text-white">{user.name ?? "User Gamestone"}</p><p className="text-xs text-slate-500">{user.email ?? "Akun Google"}</p></div></div><div className="dashboard-balance"><p>Saldo tersedia</p><strong>{money.format(user.balance)}</strong><button onClick={() => navigate("/deposit")}><Plus size={14} /> Top up saldo</button></div><nav className="mt-5">{nav.map(item => { const Icon = item.icon; return <button key={item.path} onClick={() => navigate(item.path)} className={`dash-nav-item ${location === item.path ? "dash-nav-active" : ""}`}><Icon size={16} />{item.label}</button>; })}</nav><div className="mt-7 border-t border-white/[0.07] pt-5"><button onClick={() => navigate("/games")} className="dash-nav-item"><Gamepad2 size={16} /> Kembali top up</button></div></aside><section className="dashboard-content"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="eyebrow">{activeLabel.toUpperCase()}</p><h1 className="mt-2 font-display text-[30px] font-semibold tracking-[-0.05em] text-white">{location === "/dashboard" ? `Halo, ${user.name?.split(" ")[0] ?? "User"}.` : activeLabel}</h1><p className="mt-2 text-sm text-slate-400">Order, saldo, dan status transaksi kamu tersimpan di sini.</p></div><button onClick={() => ordersQuery.refetch()} className="icon-button hidden sm:flex"><RefreshCw size={17} /></button></div>{location === "/dashboard" && <><div className="metric-grid"><div className="metric-card"><span className="metric-icon metric-icon-cyan"><Wallet size={17} /></span><p>Sisa saldo</p><strong>{money.format(user.balance)}</strong><small><WalletCards size={12} /> Siap dipakai transaksi</small></div><div className="metric-card"><span className="metric-icon metric-icon-amber"><Zap size={17} /></span><p>Transaksi sukses</p><strong>{success} order</strong><small><CircleCheckBig size={12} /> Simulator fulfillment</small></div><div className="metric-card"><span className="metric-icon metric-icon-violet"><TicketPercent size={17} /></span><p>Akun</p><strong>{user.role === "admin" ? "Admin" : "User"}</strong><small>{user.loginMethod ?? "email"}</small></div></div><div className="category-grid mt-6"><button onClick={() => navigate("/transactions")} className="category-card"><span className="category-icon"><Smartphone size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">Pulsa & Data</span><span className="mt-1 block text-xs leading-5 text-slate-400">Deteksi operator otomatis</span></button><button onClick={() => navigate("/transactions")} className="category-card"><span className="category-icon"><Landmark size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">PLN</span><span className="mt-1 block text-xs leading-5 text-slate-400">Prabayar dan tagihan</span></button><button onClick={() => navigate("/transactions")} className="category-card"><span className="category-icon"><Wallet size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">E-Wallet</span><span className="mt-1 block text-xs leading-5 text-slate-400">Layanan digital</span></button><button onClick={() => navigate("/transactions")} className="category-card"><span className="category-icon"><ReceiptText size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">Tagihan</span><span className="mt-1 block text-xs leading-5 text-slate-400">Cek sebelum bayar</span></button></div><div className="dashboard-section mt-6"><p className="section-label !mb-1">INFO OPERASIONAL</p><p className="text-sm leading-6 text-slate-300">Promo dan gangguan vendor akan ditampilkan di area ini. Saat ini seluruh fulfillment masih simulator.</p></div><OrderList orders={orders.slice(0, 5)} empty="Belum ada order. Pilih produk untuk memulai top up." navigate={navigate} /></>}{location === "/transactions" && <TransactionHub user={user} navigate={navigate} />}{location === "/history" && <OrderList orders={orders} empty="Belum ada histori transaksi." navigate={navigate} />}{location === "/deposit" && <FinanceDashboard mode="deposit" />}{location === "/mutations" && <FinanceDashboard mode="mutations" />}{location === "/profile" && <div className="dashboard-section"><p className="section-label !mb-1">AKUN</p><h2 className="font-display text-lg font-semibold text-white">Profil akun</h2><div className="profile-head mt-6"><div className="avatar avatar-cyan avatar-large">{initials(user.name)}</div><div><p className="text-base font-semibold text-white">{user.name ?? "User Gamestone"}</p><p className="mt-1 text-sm text-slate-400">{user.email ?? "Akun Google"}</p><span className="level-chip mt-3 inline-flex">{user.role.toUpperCase()}</span></div></div></div>}</section></div></main>;
}

function TransactionHub({ user, navigate }: { user: AuthUser; navigate: (path: string) => void }) {
  const productsQuery = trpc.catalog.list.useQuery({});
  const orderMutation = trpc.orders.create.useMutation();
  const postpaidMutation = trpc.orders.postpaid.useMutation();
  const [tab, setTab] = useState<"prepaid" | "postpaid">("prepaid");
  const [recipient, setRecipient] = useState("");
  const [service, setService] = useState<"PLN" | "PDAM" | "INTERNET">("PLN");
  const [customerNumber, setCustomerNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"SALDO" | "QRIS">("SALDO");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [checkedAmount, setCheckedAmount] = useState<number | null>(null);
  const products = (productsQuery.data ?? []) as Product[];
  const prepaid = products.filter(product => product.category === "pulsa" || product.category === "data");
  const selected = prepaid.find(product => product.id === selectedProductId) ?? prepaid[0];
  const operator = recipient.replace(/\D/g, "").startsWith("0812") ? "Telkomsel" : recipient.replace(/\D/g, "").startsWith("0817") ? "XL" : recipient.length >= 4 ? "Operator terdeteksi dari prefix" : "Masukkan nomor tujuan";
  const checkBill = () => { if (customerNumber.length < 8) return; setCheckedAmount(125000 + (customerNumber.replace(/\D/g, "").length * 1000)); };
  const submitPrepaid = async () => { if (!selected || recipient.length < 8) return; const order = await orderMutation.mutateAsync({ productId: selected.id, recipient, paymentMethod }); localStorage.setItem("gamestone-last-order", order.orderNumber); navigate("/invoice"); };
  const submitPostpaid = async () => { if (!checkedAmount || customerNumber.length < 8) return; const order = await postpaidMutation.mutateAsync({ service, customerNumber, amount: checkedAmount, paymentMethod }); localStorage.setItem("gamestone-last-order", order.orderNumber); navigate("/invoice"); };
  return <div className="dashboard-section"><div className="access-mode-grid"><button onClick={() => setTab("prepaid")} className={`access-mode ${tab === "prepaid" ? "access-mode-active" : ""}`}><Smartphone size={18} /><span><b>Prabayar</b><small>Pulsa & data</small></span></button><button onClick={() => setTab("postpaid")} className={`access-mode ${tab === "postpaid" ? "access-mode-active" : ""}`}><ReceiptText size={18} /><span><b>Pascabayar</b><small>Cek tagihan dulu</small></span></button></div>{tab === "prepaid" ? <div className="mt-6"><label className="field-label">Nomor tujuan</label><Input value={recipient} onChange={event => setRecipient(event.target.value)} placeholder="0812xxxxxxxx" className="form-input" /><p className="mt-2 text-xs text-cyan-200">{operator}</p><label className="field-label mt-5">Produk</label><select className="form-input" value={selected?.id ?? ""} onChange={event => setSelectedProductId(Number(event.target.value))}>{prepaid.map(product => <option key={product.id} value={product.id}>{product.title} · {money.format(product.price)}</option>)}</select><label className="field-label mt-5">Metode pembayaran</label><select className="form-input" value={paymentMethod} onChange={event => setPaymentMethod(event.target.value as typeof paymentMethod)}><option value="SALDO">Saldo akun · {money.format(user.balance)}</option><option value="QRIS">QRIS simulator</option></select><button onClick={() => void submitPrepaid()} disabled={orderMutation.isPending || !selected} className="button-primary mt-6">Beli prabayar <ArrowRight size={16} /></button></div> : <div className="mt-6"><label className="field-label">Jenis layanan</label><select value={service} onChange={event => setService(event.target.value as typeof service)} className="form-input"><option>PLN</option><option>PDAM</option><option>INTERNET</option></select><label className="field-label mt-5">Nomor pelanggan</label><Input value={customerNumber} onChange={event => { setCustomerNumber(event.target.value); setCheckedAmount(null); }} placeholder="Masukkan nomor pelanggan" className="form-input" /><button onClick={checkBill} className="button-quiet mt-4">Cek tagihan</button>{checkedAmount !== null && <div className="invoice-note mt-5"><Check size={17} /><div><p className="text-sm font-medium text-white">Tagihan ditemukan</p><p className="mt-1 text-xs text-slate-400">Total {money.format(checkedAmount)} · periode berjalan · simulator</p></div></div>}<label className="field-label mt-5">Metode pembayaran</label><select className="form-input" value={paymentMethod} onChange={event => setPaymentMethod(event.target.value as typeof paymentMethod)}><option value="SALDO">Saldo akun · {money.format(user.balance)}</option><option value="QRIS">QRIS simulator</option></select><button onClick={() => void submitPostpaid()} disabled={!checkedAmount || postpaidMutation.isPending} className="button-primary mt-6">Bayar tagihan <ArrowRight size={16} /></button></div>}<p className="mt-6 text-xs leading-5 text-slate-500">Deteksi operator dan cek tagihan saat ini adalah simulator. Integrasi vendor PPOB live memerlukan credential dan kontrak provider.</p></div>;
}

function AgentDashboard({ user, location, navigate }: { user: AuthUser; location: string; navigate: (path: string) => void }) {
  const ordersQuery = trpc.orders.mine.useQuery(undefined, { refetchInterval: 2500 });
  const orders = (ordersQuery.data ?? []) as Order[];
  const success = orders.filter(order => order.status === "SUCCESS").length;
  const omzet = orders.filter(order => order.status === "SUCCESS").reduce((sum, order) => sum + order.totalAmount, 0);
  const agentNav = [{ path: "/agent", label: "Dashboard loket", icon: LayoutDashboard }, { path: "/transactions", label: "Transaksi PPOB", icon: Smartphone }, { path: "/deposit", label: "Deposit saldo", icon: WalletCards }, { path: "/mutations", label: "Mutasi saldo", icon: CreditCard }, { path: "/history", label: "Laporan transaksi", icon: ReceiptText }];
  const active = agentNav.find(item => item.path === location)?.label ?? "Dashboard loket";
  return <main className="container pb-20 pt-9 sm:pt-12"><div className="dashboard-layout"><aside className="dashboard-sidebar"><div className="dashboard-user"><div className="avatar avatar-amber">{initials(user.name)}</div><div><p className="text-sm font-semibold text-white">{user.name ?? "Agen Gamestone"}</p><p className="text-xs text-slate-500">Agen / Loket</p></div></div><div className="dashboard-balance"><p>Saldo loket</p><strong>{money.format(user.balance)}</strong><button onClick={() => navigate("/deposit")}><Plus size={14} /> Isi saldo</button></div><nav className="mt-5">{agentNav.map(item => { const Icon = item.icon; return <button key={item.path} onClick={() => navigate(item.path)} className={`dash-nav-item ${location === item.path ? "dash-nav-active" : ""}`}><Icon size={16} />{item.label}</button>; })}</nav><div className="mt-7 border-t border-white/[0.07] pt-5"><button onClick={() => navigate("/dashboard")} className="dash-nav-item"><UserRound size={16} /> Mode pelanggan</button></div></aside><section className="dashboard-content"><div className="mb-8"><p className="eyebrow">{active.toUpperCase()}</p><h1 className="mt-2 font-display text-[30px] font-semibold tracking-[-0.05em] text-white">Pusat kerja loket.</h1><p className="mt-2 text-sm text-slate-400">Kelola transaksi pelanggan dan saldo agen dari satu area kerja.</p></div>{location === "/agent" && <><div className="metric-grid"><div className="metric-card"><span className="metric-icon metric-icon-cyan"><Wallet size={17} /></span><p>Saldo tersedia</p><strong>{money.format(user.balance)}</strong><small>Saldo siap transaksi</small></div><div className="metric-card"><span className="metric-icon metric-icon-lime"><CircleCheckBig size={17} /></span><p>Transaksi sukses</p><strong>{success}</strong><small>Order terselesaikan</small></div><div className="metric-card"><span className="metric-icon metric-icon-amber"><TrendingUp size={17} /></span><p>Omzet tercatat</p><strong>{money.format(omzet)}</strong><small>Data akun sendiri</small></div></div><div className="category-grid mt-6"><button onClick={() => navigate("/transactions")} className="category-card"><span className="category-icon"><Smartphone size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">Transaksi baru</span><span className="mt-1 block text-xs leading-5 text-slate-400">Pulsa, data, PLN, tagihan</span></button><button onClick={() => navigate("/deposit")} className="category-card"><span className="category-icon"><WalletCards size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">Tiket deposit</span><span className="mt-1 block text-xs leading-5 text-slate-400">QRIS, VA, transfer</span></button><button onClick={() => navigate("/mutations")} className="category-card"><span className="category-icon"><CreditCard size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">Mutasi saldo</span><span className="mt-1 block text-xs leading-5 text-slate-400">Audit debit dan kredit</span></button><button onClick={() => navigate("/history")} className="category-card"><span className="category-icon"><ReceiptText size={22} /></span><span className="mt-5 block text-[16px] font-semibold text-white">Laporan</span><span className="mt-1 block text-xs leading-5 text-slate-400">Riwayat transaksi loket</span></button></div><div className="dashboard-section mt-6"><p className="section-label !mb-1">DOWNLINE & KOMISI</p><p className="text-sm leading-6 text-slate-300">Pendaftaran sub-agen dan komisi akan aktif setelah modul afiliasi dikonfigurasi. Dashboard loket sudah siap dipakai untuk transaksi akun sendiri.</p></div><OrderList orders={orders.slice(0, 5)} empty="Belum ada transaksi loket." navigate={navigate} /></>}{location === "/transactions" && <TransactionHub user={user} navigate={navigate} />}{location === "/deposit" && <FinanceDashboard mode="deposit" />}{location === "/mutations" && <FinanceDashboard mode="mutations" />}{location === "/history" && <OrderList orders={orders} empty="Belum ada laporan transaksi." navigate={navigate} />}</section></div></main>;
}

function FinanceDashboard({ mode }: { mode: "deposit" | "mutations" }) {
  const depositsQuery = trpc.finance.deposits.mine.useQuery(undefined, { refetchInterval: 2000 });
  const ledgerQuery = trpc.finance.ledger.useQuery(undefined, { refetchInterval: 2000 });
  const mutation = trpc.finance.deposits.create.useMutation({ onSuccess: () => void depositsQuery.refetch() });
  const [amount, setAmount] = useState(50000);
  const [method, setMethod] = useState<"VA" | "QRIS" | "TRANSFER">("QRIS");
  const submit = async () => { try { await mutation.mutateAsync({ amount, method }); } catch {} };
  if (mode === "mutations") return <div className="dashboard-section"><div className="section-row"><div><p className="section-label !mb-1">MUTASI SALDO</p><h2 className="font-display text-lg font-semibold text-white">Riwayat debit dan kredit</h2></div></div>{(ledgerQuery.data as LedgerEntry[] | undefined)?.length ? <div className="order-list mt-5">{(ledgerQuery.data as LedgerEntry[]).map(entry => <div className="order-row" key={entry.id}><div className={`order-product-icon ${entry.direction === "CREDIT" ? "metric-icon-lime" : "metric-icon-amber"}`}><CreditCard size={17} /></div><div className="min-w-0 flex-1"><p className="text-sm font-medium text-white">{entry.reason}</p><p className="mt-1 text-xs text-slate-500">{entry.referenceId ?? "Tanpa referensi"} · {entry.note ?? ""}</p></div><div className="text-right"><p className={`font-display text-sm font-semibold ${entry.direction === "CREDIT" ? "text-lime-300" : "text-rose-300"}`}>{entry.direction === "CREDIT" ? "+" : "-"}{money.format(entry.amount)}</p><p className="mt-1 text-xs text-slate-500">Saldo {money.format(entry.balanceAfter)}</p></div></div>)}</div> : <div className="empty-state mt-5"><CreditCard size={28} /><p>Belum ada mutasi saldo.</p></div>}</div>;
  return <div className="dashboard-section"><p className="section-label !mb-1">KEUANGAN & DEPOSIT</p><h2 className="font-display text-lg font-semibold text-white">Isi saldo akun</h2><p className="mt-2 text-sm leading-6 text-slate-400">Pilih metode pembayaran. Mode saat ini adalah simulator; saldo bertambah setelah deposit dikonfirmasi.</p><div className="mt-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto]"><div><label className="field-label">Nominal deposit</label><Input type="number" min={10000} value={amount} onChange={event => setAmount(Number(event.target.value))} className="form-input" /></div><div><label className="field-label">Metode</label><select value={method} onChange={event => setMethod(event.target.value as typeof method)} className="form-input"><option value="QRIS">QRIS</option><option value="VA">Virtual Account</option><option value="TRANSFER">Transfer bank</option></select></div><button onClick={submit} disabled={mutation.isPending} className="button-primary self-end">{mutation.isPending ? "Memproses..." : "Buat deposit"}</button></div><div className="mt-8"><p className="section-label !mb-1">STATUS DEPOSIT</p>{(depositsQuery.data as Deposit[] | undefined)?.length ? <div className="order-list mt-3">{(depositsQuery.data as Deposit[]).map(deposit => <div className="order-row" key={deposit.depositNumber}><div className="order-product-icon"><WalletCards size={17} /></div><div className="min-w-0 flex-1"><p className="text-sm font-medium text-white">{deposit.depositNumber} · {deposit.method}</p><p className="mt-1 text-xs text-slate-500">{deposit.note ?? "Deposit saldo"}</p></div><div className="text-right"><p className="font-display text-sm font-semibold text-white">{money.format(deposit.amount)}</p><span className="status-pill pill-cyan">{deposit.status}</span></div></div>)}</div> : <div className="empty-state mt-3"><WalletCards size={28} /><p>Belum ada deposit.</p></div>}</div></div>;
}

function OrderList({ orders, empty, navigate }: { orders: Order[]; empty: string; navigate: (path: string) => void }) {
  return <div className="dashboard-section mt-6"><div className="section-row"><div><p className="section-label !mb-1">ORDER TERSIMPAN</p><h2 className="font-display text-lg font-semibold text-white">Riwayat top up</h2></div><button onClick={() => navigate("/games")} className="button-quiet">Top up lagi <ArrowRight size={14} /></button></div>{orders.length === 0 ? <div className="empty-state mt-5"><ReceiptText size={28} /><p>{empty}</p></div> : <div className="order-list">{orders.map(order => <div className="order-row" key={order.orderNumber}><div className="order-product-icon"><Gamepad2 size={17} /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{order.productTitle} · {order.productSubtitle}</p><p className="mt-1 text-xs text-slate-500">{order.orderNumber} · {order.recipient}</p></div><div className="text-right"><p className="font-display text-sm font-semibold text-white">{money.format(order.totalAmount)}</p><div className="mt-1"><StatusPill status={order.status} /></div></div></div>)}</div>}</div>;
}

type ProductFormValue = {
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  provider: string;
  costPrice: number;
  price: number;
  oldPrice: number | null;
  tag: string | null;
  meta: string;
  image: string | null;
  accent: string;
  badgeTone: "amber" | "cyan" | "lime" | null;
  active: boolean;
};

const blankProduct: ProductFormValue = { slug: "", title: "", subtitle: "", category: "game", provider: "", costPrice: 0, price: 0, oldPrice: null, tag: null, meta: "Proses ± 10 detik", image: null, accent: "from-violet-500/30 via-blue-500/20 to-cyan-400/20", badgeTone: "cyan", active: true };

function ProductForm({ initial, onSubmit, onCancel, busy }: { initial?: Product | null; onSubmit: (data: ProductFormValue) => void; onCancel: () => void; busy: boolean }) {
  const [form, setForm] = useState<ProductFormValue>(initial ? { slug: initial.slug, title: initial.title, subtitle: initial.subtitle, category: initial.category, provider: initial.provider, costPrice: initial.costPrice, price: initial.price, oldPrice: initial.oldPrice, tag: initial.tag, meta: initial.meta, image: initial.image, accent: initial.accent, badgeTone: initial.badgeTone, active: initial.active === 1 } : blankProduct);
  const update = <K extends keyof ProductFormValue>(key: K, value: ProductFormValue[K]) => setForm(prev => ({ ...prev, [key]: value }));
  return <form onSubmit={event => { event.preventDefault(); onSubmit(form); }} className="product-form"><div className="admin-form-grid"><div><label className="field-label">Slug</label><Input required value={form.slug} onChange={event => update("slug", event.target.value)} className="form-input" /></div><div><label className="field-label">Nama produk</label><Input required value={form.title} onChange={event => update("title", event.target.value)} className="form-input" /></div><div><label className="field-label">Game/provider</label><Input required value={form.subtitle} onChange={event => update("subtitle", event.target.value)} className="form-input" /></div><div><label className="field-label">Provider</label><Input required value={form.provider} onChange={event => update("provider", event.target.value)} className="form-input" /></div><div><label className="field-label">Kategori</label><select value={form.category} onChange={event => update("category", event.target.value as ProductCategory)} className="form-input"><option value="game">Game</option><option value="pulsa">Pulsa</option><option value="data">Paket data</option><option value="voucher">Voucher</option></select></div><div><label className="field-label">Harga modal</label><Input required min={0} type="number" value={form.costPrice} onChange={event => update("costPrice", Number(event.target.value))} className="form-input" /></div><div><label className="field-label">Harga jual</label><Input required min={1} type="number" value={form.price} onChange={event => update("price", Number(event.target.value))} className="form-input" /></div><div><label className="field-label">Harga lama</label><Input type="number" value={form.oldPrice ?? ""} onChange={event => update("oldPrice", event.target.value ? Number(event.target.value) : null)} className="form-input" /></div><div><label className="field-label">Path gambar</label><Input value={form.image ?? ""} onChange={event => update("image", event.target.value || null)} placeholder="/media/game-mlbb-user.jpg" className="form-input" /></div><div className="sm:col-span-2"><label className="field-label">Metadata proses</label><Input required value={form.meta} onChange={event => update("meta", event.target.value)} className="form-input" /></div></div><label className="mt-4 flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={form.active} onChange={event => update("active", event.target.checked)} /> Produk aktif di storefront</label><div className="mt-5 flex gap-2"><button disabled={busy} className="button-primary">{busy ? <RefreshCw size={15} className="animate-spin" /> : <Check size={15} />} Simpan produk</button><button type="button" onClick={onCancel} className="button-quiet">Batal</button></div></form>;
}

function AdminContentPanel({ content, onSave, busy }: { content: Array<{ contentKey: string; value: string }>; onSave: (contentKey: string, value: string) => void; busy: boolean }) {
  const defaults = { heroBanner: "/media/SpandukTopUpGameDinamis.png", heroBannerAlt: "GameStone Top Up Game Favoritmu", announcement: "Sistem aktif · Katalog database · Fulfillment simulator", catalogIntro: "Harga dan gambar produk dibaca dari katalog admin.", providerNote: "Logo game pada katalog memakai aset produk yang dikelola admin. Provider ditampilkan sebagai referensi katalog." };
  const initial = Object.fromEntries(Object.keys(defaults).map(key => [key, content.find(item => item.contentKey === key)?.value ?? defaults[key as keyof typeof defaults]]));
  const [form, setForm] = useState<Record<string, string>>(initial);
  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const fields = [
    { key: "heroBanner", label: "Path banner hero", hint: "Gunakan path aset publik, contoh /media/banner.png" },
    { key: "heroBannerAlt", label: "Alt text banner", hint: "Deskripsi aksesibilitas banner" },
    { key: "announcement", label: "Label pengumuman", hint: "Tampil di area kebutuhan storefront" },
    { key: "catalogIntro", label: "Deskripsi katalog", hint: "Tampil di bawah judul katalog" },
    { key: "providerNote", label: "Catatan provider", hint: "Tampil pada area katalog & provider" },
  ];
  return <div className="admin-panel"><div className="section-row"><div><p className="section-label !mb-1">CONTENT MANAGEMENT</p><h2 className="font-display text-lg font-semibold text-white">Konten website</h2><p className="mt-2 text-sm text-slate-400">Perubahan disimpan ke database dan langsung dibaca storefront.</p></div><span className="status-pill pill-lime">DATABASE</span></div><div className="mt-6 grid gap-5">{fields.map(field => <div key={field.key}><label className="field-label">{field.label}<span>{field.hint}</span></label>{field.key === "heroBanner" || field.key === "heroBannerAlt" ? <Input value={form[field.key] ?? ""} onChange={event => update(field.key, event.target.value)} className="form-input" /> : <textarea value={form[field.key] ?? ""} onChange={event => update(field.key, event.target.value)} className="form-input min-h-24 resize-y" />}</div>)}</div><div className="mt-6 flex flex-wrap gap-2"><button disabled={busy} onClick={() => fields.forEach(field => onSave(field.key, form[field.key] ?? ""))} className="button-primary">{busy ? <RefreshCw size={15} className="animate-spin" /> : <Check size={15} />} Simpan semua konten</button><button onClick={() => window.open(form.heroBanner, "_blank", "noopener,noreferrer")} className="button-quiet">Pratinjau banner <ArrowRight size={14} /></button></div><div className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3"><img src={form.heroBanner} alt={form.heroBannerAlt} className="max-h-64 w-full rounded-xl object-cover" onError={event => { event.currentTarget.style.display = "none"; }} /><p className="mt-3 text-xs text-slate-500">Banner memakai URL/path yang dikelola admin. Pastikan aset tersedia di `client/public` atau storage project.</p></div></div>;
}

function AdminDashboard({ location, navigate, toast }: { location: string; navigate: (path: string) => void; toast: (message: string) => void }) {
  const productsQuery = trpc.admin.products.list.useQuery();
  const contentQuery = trpc.admin.content.list.useQuery();
  const ordersQuery = trpc.admin.orders.list.useQuery(undefined, { refetchInterval: 2500 });
  const usersQuery = trpc.admin.users.list.useQuery();
  const depositsQuery = trpc.admin.deposits.list.useQuery(undefined, { refetchInterval: 2500 });
  const utils = trpc.useUtils();
  const createMutation = trpc.admin.products.create.useMutation({ onSuccess: () => { void utils.admin.products.list.invalidate(); toast("Produk berhasil dibuat."); } });
  const updateMutation = trpc.admin.products.update.useMutation({ onSuccess: () => { void utils.admin.products.list.invalidate(); toast("Produk berhasil diperbarui."); } });
  const deleteMutation = trpc.admin.products.remove.useMutation({ onSuccess: () => { void utils.admin.products.list.invalidate(); toast("Produk dihapus."); } });
  const contentMutation = trpc.admin.content.update.useMutation({ onSuccess: () => { void utils.admin.content.list.invalidate(); } });
  const statusMutation = trpc.admin.orders.updateStatus.useMutation({ onSuccess: () => { void utils.admin.orders.list.invalidate(); toast("Status order diperbarui."); } });
  const userMutation = trpc.admin.users.update.useMutation({ onSuccess: () => { void utils.admin.users.list.invalidate(); toast("Akun user diperbarui."); } });
  const deleteUserMutation = trpc.admin.users.remove.useMutation({ onSuccess: () => { void utils.admin.users.list.invalidate(); toast("Akun berhasil dihapus."); } });
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const products = (productsQuery.data ?? []) as Product[];
  const orders = (ordersQuery.data ?? []) as Order[];
  const adminUsers = (usersQuery.data ?? []) as AdminUser[];
  const deposits = (depositsQuery.data ?? []) as Deposit[];
  const section = location === "/admin" ? "overview" : location.replace("/admin/", "");
  const saveProduct = async (data: ProductFormValue) => {
    try {
      if (editing) await updateMutation.mutateAsync({ id: editing.id, data });
      else await createMutation.mutateAsync(data);
      setEditing(null); setAdding(false);
    } catch (error) { toast(getErrorMessage(error)); }
  };
  const removeProduct = async (product: Product) => { if (!window.confirm(`Hapus ${product.title}?`)) return; try { await deleteMutation.mutateAsync({ id: product.id }); } catch (error) { toast(getErrorMessage(error)); } };
  const settledOrders = orders.filter(order => order.status === "SUCCESS");
  const statSuccess = settledOrders.length;
  const failedOrders = orders.filter(order => order.status === "FAILED").length;
  const revenue = settledOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const profit = settledOrders.reduce((sum, order) => sum + order.productAmount - (products.find(product => product.id === order.productId)?.costPrice ?? 0), 0);
  const successRate = orders.length ? Math.round((statSuccess / orders.length) * 100) : 0;
  const sideItems = [{ id: "overview", label: "Overview", icon: LayoutDashboard, path: "/admin" }, { id: "content", label: "Konten website", icon: TicketPercent, path: "/admin/content" }, { id: "products", label: "Produk & harga", icon: Package, path: "/admin/products" }, { id: "orders", label: "Operasional transaksi", icon: ReceiptText, path: "/admin/orders" }, { id: "deposits", label: "Finance & deposit", icon: WalletCards, path: "/admin/deposits" }, { id: "users", label: "Manajemen user", icon: UserRound, path: "/admin/users" }, { id: "settings", label: "Pengaturan sistem", icon: Settings2, path: "/admin/settings" }];
  return <main className="container pb-20 pt-9 sm:pt-12"><div className="admin-layout"><aside className="admin-sidebar"><div className="admin-console-label"><span className="console-dot" /> OPERATOR CONSOLE</div><div className="admin-profile"><div className="avatar avatar-amber">AD</div><div><p className="text-sm font-semibold text-white">Admin Gamestone</p><p className="text-xs text-slate-500">Role protected</p></div></div><nav className="mt-7">{sideItems.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => navigate(item.path)} className={`dash-nav-item ${section === item.id ? "dash-nav-active" : ""}`}><Icon size={16} />{item.label}{item.id === "orders" && orders.length > 0 && <span className="nav-count">{orders.length}</span>}</button>; })}</nav><div className="admin-health"><div className="flex items-center justify-between"><span className="section-label !mb-0">SYSTEM HEALTH</span><span className="health-dot" /></div><p className="mt-3 text-xs leading-5 text-slate-400">Database dan simulator order aktif.</p></div></aside><section className="admin-content"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">{section.toUpperCase()}</p><h1 className="mt-2 font-display text-[30px] font-semibold tracking-[-0.05em] text-white">{section === "overview" ? "Pusat kendali Gamestone." : section === "content" ? "Kelola konten website." : section === "products" ? "Kelola master produk." : section === "orders" ? "Pantau transaksi." : "Pengaturan aplikasi."}</h1><p className="mt-2 text-sm text-slate-400">Semua aksi di console ini divalidasi sebagai admin di server.</p></div><div className="flex gap-2"><button onClick={() => navigate("/")} className="button-quiet">Lihat storefront</button>{section === "products" && <button onClick={() => { setAdding(true); setEditing(null); }} className="button-primary"><Plus size={15} /> Tambah produk</button>}</div></div>{section === "overview" && <><div className="admin-stat-grid"><div className="admin-stat"><div className="admin-stat-icon stat-cyan"><CircleDollarSign size={17} /></div><p>Omzet settled</p><strong>{money.format(revenue)}</strong><small><TrendingUp size={11} /> {statSuccess} order sukses</small></div><div className="admin-stat"><div className="admin-stat-icon stat-lime"><TrendingUp size={17} /></div><p>Profit kotor</p><strong>{money.format(profit)}</strong><small>Harga jual − modal</small></div><div className="admin-stat"><div className="admin-stat-icon stat-amber"><Package size={17} /></div><p>Produk aktif</p><strong>{products.filter(product => product.active === 1).length}</strong><small><Check size={11} /> Katalog database</small></div><div className="admin-stat"><div className="admin-stat-icon stat-lime"><CircleCheckBig size={17} /></div><p>Transaksi sukses</p><strong>{statSuccess}</strong><small><ShieldCheck size={11} /> Simulator fulfillment</small></div><div className="admin-stat"><div className="admin-stat-icon stat-violet"><BarChart3 size={17} /></div><p>Rasio sukses</p><strong>{successRate}%</strong><small>{failedOrders} gagal · simulator</small></div></div><div className="admin-panel mt-6"><div className="section-row"><div><p className="section-label !mb-1">TRANSAKSI TERBARU</p><h2 className="font-display text-lg font-semibold text-white">Order masuk</h2></div><button onClick={() => navigate("/admin/orders")} className="button-quiet">Semua transaksi <ArrowRight size={14} /></button></div><AdminOrderTable orders={orders.slice(0, 8)} onStatus={status => statusMutation.mutate(status)} /></div></>}{section === "content" && <AdminContentPanel content={(contentQuery.data ?? []) as Array<{ contentKey: string; value: string }>} busy={contentMutation.isPending} onSave={(contentKey, value) => { contentMutation.mutate({ contentKey, value }); toast("Konten disimpan."); }} />}{section === "products" && <div className="admin-panel">{(adding || editing) && <ProductForm initial={editing} onSubmit={saveProduct} onCancel={() => { setAdding(false); setEditing(null); }} busy={createMutation.isPending || updateMutation.isPending} />}<div className={adding || editing ? "mt-8" : ""}><div className="section-row"><div><p className="section-label !mb-1">CATALOG CRUD</p><h2 className="font-display text-lg font-semibold text-white">{products.length} produk</h2></div><button onClick={() => productsQuery.refetch()} className="icon-button"><RefreshCw size={16} /></button></div><div className="admin-product-list">{products.map(product => <div className="admin-product-row" key={product.id}><div className="admin-product-thumb">{product.image ? <img src={product.image} alt="" /> : <Gamepad2 size={18} />}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white">{product.title}</p><p className="truncate text-xs text-slate-500">{product.subtitle} · {product.provider}</p></div><div className="hidden text-right sm:block"><p className="text-sm font-semibold text-white">{money.format(product.price)}</p><p className="text-xs text-slate-500">{product.active === 1 ? "Aktif" : "Nonaktif"}</p></div><button onClick={() => { setEditing(product); setAdding(false); }} className="icon-button"><Settings2 size={15} /></button><button onClick={() => void removeProduct(product)} className="icon-button text-rose-300"><X size={15} /></button></div>)}</div></div></div>}{section === "orders" && <div className="admin-panel"><div className="section-row"><div><p className="section-label !mb-1">ORDER MONITORING</p><h2 className="font-display text-lg font-semibold text-white">{orders.length} transaksi</h2></div><button onClick={() => ordersQuery.refetch()} className="icon-button"><RefreshCw size={16} /></button></div><AdminOrderTable orders={orders} onStatus={status => statusMutation.mutate(status)} /></div>}{(section === "deposits" || section === "users") && <AdminExtraPanel section={section} deposits={deposits} users={adminUsers} onUserStatus={(id, status) => userMutation.mutate({ id, status })} onUserAccountType={(id, accountType) => userMutation.mutate({ id, accountType })} onUserDelete={id => { deleteUserMutation.mutate({ id }); }} deleteBusy={deleteUserMutation.isPending} />}{section === "settings" && <div className="admin-panel empty-admin"><div className="empty-admin-icon"><Settings2 size={25} /></div><h2 className="mt-5 font-display text-xl font-semibold text-white">Integrasi siap disambungkan</h2><p className="mt-2 max-w-md text-sm leading-6 text-slate-400">Auth, katalog, order, dan simulator sudah aktif. Payment gateway, supplier API, webhook, retry, dan ledger menunggu credential provider live.</p></div>}</section></div></main>;
}

function DeleteUserDialog({ account, busy, onCancel, onConfirm }: { account: AdminUser | null; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!account) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="delete-user-title"><div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101b2d] p-6 shadow-2xl"><div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-400/10 text-rose-300"><Trash2 size={20} /></span><div><p className="eyebrow">KONFIRMASI AKSI</p><h2 id="delete-user-title" className="mt-2 font-display text-xl font-semibold text-white">Yakin hapus akun ini?</h2><p className="mt-2 text-sm leading-6 text-slate-400">Akun <strong className="text-slate-200">{account.name ?? account.email ?? `User #${account.id}`}</strong> akan dihapus secara permanen jika tidak memiliki histori transaksi atau saldo.</p></div></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onCancel} className="button-quiet">Batal hapus</button><button type="button" onClick={onConfirm} disabled={busy} className="button-primary !border-rose-400/40 !bg-rose-500/15 !text-rose-200">{busy ? <RefreshCw size={15} className="animate-spin" /> : <Trash2 size={15} />} Ya, hapus user</button></div></div></div>;
}

function UserManagementPanel({ users, onUserStatus, onUserAccountType, onUserDelete, busy }: { users: AdminUser[]; onUserStatus: (id: number, status: "active" | "suspended") => void; onUserAccountType: (id: number, accountType: "customer" | "agent") => void; onUserDelete: (id: number) => void; busy: boolean }) {
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  return <><div className="admin-panel"><div className="section-row"><div><p className="section-label !mb-1">USER MANAGEMENT</p><h2 className="font-display text-lg font-semibold text-white">{users.length} akun</h2></div></div><div className="admin-product-list">{users.map(account => <div className="admin-product-row" key={account.id}><div className="avatar avatar-cyan">{initials(account.name)}</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-white">{account.name ?? "Tanpa nama"}</p><p className="text-xs text-slate-500">{account.email ?? "OAuth account"} · {money.format(account.balance)}</p></div><select value={account.accountType} onChange={event => onUserAccountType(account.id, event.target.value as "customer" | "agent")} className="admin-status-select"><option value="customer">PELANGGAN</option><option value="agent">AGEN / LOKET</option></select><select value={account.status} onChange={event => onUserStatus(account.id, event.target.value as "active" | "suspended")} className="admin-status-select"><option value="active">ACTIVE</option><option value="suspended">SUSPENDED</option></select><button onClick={() => setDeleting(account)} className="icon-button text-rose-300" title="Hapus user" aria-label={`Hapus ${account.name ?? account.email ?? "user"}`}><Trash2 size={15} /></button></div>)}</div><p className="mt-4 text-xs leading-5 text-slate-500">Penghapusan hanya diizinkan untuk akun non-admin tanpa order, deposit, atau mutasi saldo. Akun berhistori harus disuspend agar audit tetap utuh.</p></div><DeleteUserDialog account={deleting} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => { if (deleting) onUserDelete(deleting.id); setDeleting(null); }} /></>;
}

function AdminExtraPanel({ section, deposits, users, onUserStatus, onUserAccountType, onUserDelete, deleteBusy }: { section: string; deposits: Deposit[]; users: AdminUser[]; onUserStatus: (id: number, status: "active" | "suspended") => void; onUserAccountType: (id: number, accountType: "customer" | "agent") => void; onUserDelete: (id: number) => void; deleteBusy: boolean }) {
  if (section === "deposits") return <div className="admin-panel"><div className="section-row"><div><p className="section-label !mb-1">FINANCE & DEPOSIT</p><h2 className="font-display text-lg font-semibold text-white">{deposits.length} deposit</h2></div></div><div className="admin-product-list">{deposits.map(deposit => <div className="admin-product-row" key={deposit.depositNumber}><div className="admin-product-thumb"><WalletCards size={18} /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-white">{deposit.depositNumber} · User #{deposit.userId}</p><p className="text-xs text-slate-500">{deposit.method} · {money.format(deposit.amount)}</p></div><span className="status-pill pill-cyan">{deposit.status}</span></div>)}</div>{deposits.length === 0 && <div className="empty-state"><WalletCards size={25} /><p>Belum ada deposit.</p></div>}</div>;
  if (section === "users") return <UserManagementPanel users={users} onUserStatus={onUserStatus} onUserAccountType={onUserAccountType} onUserDelete={onUserDelete} busy={deleteBusy} />;
  return null;
}

function AdminOrderTable({ orders, onStatus }: { orders: Order[]; onStatus: (input: { orderNumber: string; status: OrderStatus }) => void }) {
  return <div className="table-wrap mt-5"><table><thead><tr><th>Order</th><th>Pelanggan</th><th>Produk</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{orders.map(order => <tr key={order.orderNumber}><td className="font-display text-xs text-cyan-200">{order.orderNumber}</td><td>{order.recipient}</td><td className="text-slate-400">{order.productTitle}</td><td className="font-display text-white">{money.format(order.totalAmount)}</td><td><StatusPill status={order.status} /></td><td><select value={order.status} onChange={event => onStatus({ orderNumber: order.orderNumber, status: event.target.value as OrderStatus })} className="admin-status-select"><option>PENDING PAYMENT</option><option>PROCESSING</option><option>SUCCESS</option><option>FAILED</option></select></td></tr>)}</tbody></table>{orders.length === 0 && <div className="empty-state"><ReceiptText size={25} /><p>Belum ada order</p></div>}</div>;
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const { user: authUser, logout, refresh } = useAuth();
  const user = authUser as AuthUser | null;
  const productsQuery = trpc.catalog.list.useQuery({});
  const products = (productsQuery.data ?? []) as Product[];
  const [query, setQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lastOrderNumber, setLastOrderNumber] = useState<string | null>(() => localStorage.getItem("gamestone-last-order"));
  const [toastMessage, setToastMessage] = useState("");
  useEffect(() => { if (!toastMessage) return; const timer = window.setTimeout(() => setToastMessage(""), 3600); return () => window.clearTimeout(timer); }, [toastMessage]);
  const navigate = (path: string) => { setLocation(path); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const handleLogout = async () => { try { await logout(); navigate("/"); } catch (error) { setToastMessage(getErrorMessage(error)); } };
  const selectProduct = (product: Product) => { setSelectedProduct(product); localStorage.setItem("gamestone-pending-product", String(product.id)); if (user) navigate("/checkout"); else navigate("/login"); };
  const onLogin = () => navigate("/login");
  const onAuthSuccess = async (signedInUser: AuthUser) => { await refresh(); const pending = localStorage.getItem("gamestone-pending-product"); localStorage.removeItem("gamestone-pending-role"); if (signedInUser.role === "admin") navigate("/admin"); else if (pending) { const product = products.find(item => item.id === Number(pending)); if (product) setSelectedProduct(product); localStorage.removeItem("gamestone-pending-product"); navigate(product ? "/checkout" : signedInUser.accountType === "agent" ? "/agent" : "/dashboard"); } else navigate(signedInUser.accountType === "agent" ? "/agent" : "/dashboard"); };
  useEffect(() => { const pendingId = localStorage.getItem("gamestone-pending-product"); if (user && pendingId && !selectedProduct) { const product = products.find(item => item.id === Number(pendingId)); if (product && (location === "/" || location === "/login")) { setSelectedProduct(product); localStorage.removeItem("gamestone-pending-product"); navigate("/checkout"); } } }, [user, products, location]);
  useEffect(() => { if (location.startsWith("/admin") && user && user.role !== "admin") setToastMessage("Akses admin membutuhkan akun dengan role admin."); }, [location, user]);
  useEffect(() => { if (!user || location === "/login") return; if (user.role === "admin" && location === "/dashboard") navigate("/admin"); else if (user.role === "user" && user.accountType === "agent" && location === "/dashboard") navigate("/agent"); }, [location, user]);
  const isAdminRoute = location.startsWith("/admin");
  const isAgentRoute = location.startsWith("/agent");
  const isDashboard = ["/dashboard", "/transactions", "/history", "/deposit", "/mutations", "/profile"].includes(location);
  const isLogin = location === "/login";
  const roleMode: AccessMode = isAdminRoute ? "admin" : "user";
  const toast = (message: string) => setToastMessage(message);
  let content;
  if (isLogin || (isAdminRoute && user?.role !== "admin") || (isAgentRoute && !(user?.role === "user" && user.accountType === "agent"))) content = <AccessPage initialMode={roleMode} singleLogin={location === "/login"} toast={toast} onSuccess={onAuthSuccess} onBack={() => navigate("/")} />;
  else if (isAdminRoute) content = <AdminDashboard location={location} navigate={navigate} toast={toast} />;
  else if (isAgentRoute) content = <AgentDashboard user={user as AuthUser} location={location} navigate={navigate} />;
  else if (location === "/checkout") content = user ? <Checkout product={selectedProduct} user={user} navigate={navigate} toast={toast} onCreated={order => { localStorage.setItem("gamestone-last-order", order.orderNumber); setLastOrderNumber(order.orderNumber); }} /> : <AccessPage initialMode="user" toast={toast} onSuccess={onAuthSuccess} onBack={() => navigate("/games")} />;
  else if (location === "/invoice") content = <Invoice orderNumber={lastOrderNumber} navigate={navigate} />;
  else if (isDashboard) content = user ? (user.role === "admin" ? <AdminDashboard location="/admin" navigate={navigate} toast={toast} /> : user.accountType === "agent" ? <AgentDashboard user={user} location={location} navigate={navigate} /> : <CustomerDashboard user={user} location={location} navigate={navigate} />) : <AccessPage initialMode="user" toast={toast} onSuccess={onAuthSuccess} onBack={() => navigate("/")} />;
  else content = <Storefront location={location} products={products} loading={productsQuery.isLoading} query={query} setQuery={setQuery} onSelect={selectProduct} navigate={navigate} />;
  return <div className="min-h-screen bg-[#07101f] text-slate-100"><div className="site-grid" /><Header location={location} navigate={navigate} user={user} onLogin={onLogin} onLogout={() => void handleLogout()} />{content}<footer className="border-t border-white/[0.07] bg-[#050b15]/75"><div className="container flex flex-col justify-between gap-5 py-8 text-xs text-slate-500 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><Logo compact /><span>Top up digital, tersimpan rapi.</span></div><div className="flex flex-wrap gap-5"><button onClick={() => navigate(user?.role === "admin" ? "/admin" : "/login")} className="hover:text-slate-300">{user?.role === "admin" ? "Admin console" : "Masuk / Registrasi"}</button><span>© 2026 Gamestone</span></div></div></footer>{toastMessage && <div className="toast-message"><CircleCheckBig size={17} className="text-lime-300" /><span>{toastMessage}</span><button onClick={() => setToastMessage("")}><X size={15} /></button></div>}</div>;
}
