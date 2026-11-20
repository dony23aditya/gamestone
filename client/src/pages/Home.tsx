import { useEffect, useMemo, useState, type ComponentType } from "react";
import { useLocation } from "wouter";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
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
  Headphones,
  LayoutDashboard,
  LifeBuoy,
  Landmark,
  LogIn,
  Menu,
  MoreHorizontal,
  Package,
  PanelLeft,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  TicketPercent,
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
type OrderStatus = "PENDING PAYMENT" | "PROCESSING" | "SUCCESS";

type Product = {
  id: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  tag?: string;
  meta: string;
  icon: IconType;
  image?: string;
  accent: string;
  badgeTone?: "amber" | "cyan" | "lime";
};

const products: Product[] = [
  {
    id: "ml-86",
    title: "86 Diamonds",
    subtitle: "Mobile Legends",
    category: "game",
    price: 20500,
    oldPrice: 23000,
    tag: "Hemat 11%",
    meta: "Proses ± 10 detik",
    icon: Sparkles,
    image: "/media/mlbb.png",
    accent: "from-violet-500/30 via-blue-500/20 to-cyan-400/20",
    badgeTone: "amber",
  },
  {
    id: "ff-70",
    title: "70 Diamonds",
    subtitle: "Free Fire",
    category: "game",
    price: 9700,
    oldPrice: 11000,
    tag: "Paling laris",
    meta: "Proses ± 8 detik",
    icon: Zap,
    image: "/media/freefire.png",
    accent: "from-orange-500/30 via-rose-500/20 to-amber-300/20",
    badgeTone: "cyan",
  },
  {
    id: "pubg-60",
    title: "60 UC",
    subtitle: "PUBG Mobile",
    category: "game",
    price: 14500,
    meta: "Proses ± 12 detik",
    icon: Gamepad2,
    image: "/media/pubg.jpg",
    accent: "from-sky-500/30 via-indigo-500/20 to-violet-400/20",
    badgeTone: "lime",
  },
  {
    id: "genshin-60",
    title: "60 Genesis Crystals",
    subtitle: "Genshin Impact",
    category: "game",
    price: 14500,
    meta: "Proses ± 15 detik",
    icon: Sparkles,
    image: "/media/genshin.jpg",
    accent: "from-pink-500/30 via-fuchsia-500/20 to-indigo-400/20",
    badgeTone: "cyan",
  },
  {
    id: "telkomsel-15",
    title: "15.000 Pulsa",
    subtitle: "Telkomsel",
    category: "pulsa",
    price: 15800,
    meta: "Cek nomor otomatis",
    icon: Smartphone,
    image: "/media/operators.webp",
    accent: "from-red-500/30 via-orange-500/20 to-amber-300/20",
    badgeTone: "amber",
  },
  {
    id: "xl-combo",
    title: "Xtra Combo Flex S",
    subtitle: "XL Prabayar",
    category: "data",
    price: 24500,
    oldPrice: 27000,
    tag: "Promo",
    meta: "Masa aktif 30 hari",
    icon: Smartphone,
    image: "/media/operators.webp",
    accent: "from-blue-500/30 via-cyan-500/20 to-teal-300/20",
    badgeTone: "cyan",
  },
  {
    id: "indosat-freedom",
    title: "Freedom Internet 10GB",
    subtitle: "Indosat",
    category: "data",
    price: 32500,
    meta: "Masa aktif 28 hari",
    icon: Smartphone,
    image: "/media/operators.webp",
    accent: "from-rose-500/30 via-pink-500/20 to-amber-300/20",
    badgeTone: "lime",
  },
  {
    id: "google-play-20",
    title: "Google Play 20K",
    subtitle: "Voucher digital",
    category: "voucher",
    price: 21400,
    meta: "Kode dikirim otomatis",
    icon: TicketPercent,
    accent: "from-emerald-500/30 via-cyan-500/20 to-sky-300/20",
    badgeTone: "amber",
  },
];

const categoryData: Array<{
  id: ProductCategory;
  label: string;
  desc: string;
  icon: IconType;
  route: string;
  color: string;
}> = [
  {
    id: "game",
    label: "Voucher game",
    desc: "MLBB, FF, PUBG & lainnya",
    icon: Gamepad2,
    route: "/games",
    color: "from-violet-500/30 to-cyan-400/10",
  },
  {
    id: "pulsa",
    label: "Pulsa",
    desc: "Semua operator, 24/7",
    icon: Smartphone,
    route: "/pulsa",
    color: "from-orange-500/30 to-amber-300/10",
  },
  {
    id: "data",
    label: "Paket data",
    desc: "Kuota harian & bulanan",
    icon: Zap,
    route: "/data",
    color: "from-blue-500/30 to-cyan-300/10",
  },
  {
    id: "voucher",
    label: "Voucher digital",
    desc: "Gift card & wallet",
    icon: TicketPercent,
    route: "/voucher",
    color: "from-emerald-500/30 to-teal-300/10",
  },
];

const money = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const shortMoney = (value: number) =>
  `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)}`;

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="brand-mark">
        <span />
      </div>
      {!compact && (
        <span className="font-display text-[19px] font-bold tracking-[-0.04em] text-white">
          GAME<span className="text-brand">STONE</span>
        </span>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: OrderStatus }) {
  const config = {
    "PENDING PAYMENT": { className: "pill-amber", icon: Clock3 },
    PROCESSING: { className: "pill-cyan", icon: RefreshCw },
    SUCCESS: { className: "pill-lime", icon: CircleCheckBig },
  }[status];
  const Icon = config.icon;
  return (
    <span className={`status-pill ${config.className}`}>
      <Icon size={13} />
      {status}
    </span>
  );
}

function Header({
  location,
  navigate,
  onLogin,
}: {
  location: string;
  navigate: (path: string) => void;
  onLogin: () => void;
}) {
  const [open, setOpen] = useState(false);
  const isAdmin = location.startsWith("/admin");
  const navItems = isAdmin
    ? [
        { label: "Overview", path: "/admin" },
        { label: "Produk", path: "/admin/products" },
        { label: "Transaksi", path: "/admin/orders" },
        { label: "Reseller", path: "/admin/resellers" },
      ]
    : [
        { label: "Game", path: "/games" },
        { label: "Pulsa", path: "/pulsa" },
        { label: "Paket data", path: "/data" },
        { label: "Voucher", path: "/voucher" },
      ];
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#07101f]/90 backdrop-blur-xl">
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <button
          onClick={() => navigate(isAdmin ? "/admin" : "/")}
          aria-label="Kembali ke beranda"
          className="shrink-0"
        >
          <Logo />
        </button>
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-link ${location === item.path || (item.path === "/admin" && location === "/admin") ? "nav-link-active" : ""}`}
            >
              {item.label}
            </button>
          ))}
          {!isAdmin && (
            <button
              onClick={() => navigate("/dashboard")}
              className={`nav-link ${location === "/dashboard" ? "nav-link-active" : ""}`}
            >
              Dashboard
            </button>
          )}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          {isAdmin ? (
            <button onClick={() => navigate("/")} className="button-quiet">
              <ArrowRight size={15} className="rotate-180" /> Lihat storefront
            </button>
          ) : (
            <button
              onClick={() => navigate("/deposit")}
              className="balance-chip"
            >
              <WalletCards size={16} />
              <span className="hidden xl:inline">Saldo</span>
              <strong>{shortMoney(125000)}</strong>
            </button>
          )}
          <button onClick={onLogin} className="button-primary">
            <LogIn size={15} /> Masuk
          </button>
        </div>
        <button
          className="rounded-xl border border-white/10 p-2 text-slate-300 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Buka menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/[0.07] px-4 pb-4 pt-2 lg:hidden">
          <div className="container flex flex-col gap-1">
            {navItems.map(item => (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setOpen(false);
                }}
                className="nav-link-mobile"
              >
                {item.label}
                <ArrowRight size={15} />
              </button>
            ))}
            {!isAdmin && (
              <button
                onClick={() => {
                  navigate("/dashboard");
                  setOpen(false);
                }}
                className="nav-link-mobile"
              >
                Dashboard
                <ArrowRight size={15} />
              </button>
            )}
            <button onClick={onLogin} className="button-primary mt-3 w-full">
              <LogIn size={15} /> Masuk ke akun
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

function ProductCard({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (product: Product) => void;
}) {
  const Icon = product.icon;
  return (
    <button
      onClick={() => onSelect(product)}
      className="product-card group text-left"
    >
      <div className={`product-art bg-gradient-to-br ${product.accent}`}>
        {product.image ? (
          <img
            src={product.image}
            alt={product.subtitle}
            className="product-image"
          />
        ) : (
          <Icon size={28} strokeWidth={1.7} />
        )}
        <span className="art-spark">✦</span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold leading-tight text-white">
            {product.title}
          </p>
          <p className="mt-1 text-xs text-slate-400">{product.subtitle}</p>
        </div>
        {product.tag && (
          <span
            className={`mini-tag ${product.badgeTone === "cyan" ? "mini-tag-cyan" : product.badgeTone === "lime" ? "mini-tag-lime" : ""}`}
          >
            {product.tag}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <p className="font-display text-[17px] font-semibold tracking-tight text-white">
            {money.format(product.price)}
          </p>
          {product.oldPrice && (
            <p className="text-[11px] text-slate-500 line-through">
              {money.format(product.oldPrice)}
            </p>
          )}
        </div>
        <span className="product-arrow">
          <ArrowRight size={16} />
        </span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck size={13} className="text-cyan-300/80" />
        {product.meta}
      </p>
    </button>
  );
}

function SectionHeading({
  eyebrow,
  title,
  copy,
  action,
  onAction,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 font-display text-[25px] font-semibold tracking-[-0.04em] text-white sm:text-[30px]">
          {title}
        </h2>
        {copy && (
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            {copy}
          </p>
        )}
      </div>
      {action && (
        <button
          onClick={onAction}
          className="button-quiet self-start sm:self-auto"
        >
          {action}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function Storefront({
  location,
  navigate,
  onSelect,
  query,
  setQuery,
  activeFilter,
  setActiveFilter,
}: {
  location: string;
  navigate: (path: string) => void;
  onSelect: (product: Product) => void;
  query: string;
  setQuery: (value: string) => void;
  activeFilter: ProductCategory | "all";
  setActiveFilter: (value: ProductCategory | "all") => void;
}) {
  const isCatalog = ["/games", "/pulsa", "/data", "/voucher"].includes(
    location
  );
  const routeCategory =
    location === "/games"
      ? "game"
      : location === "/pulsa"
        ? "pulsa"
        : location === "/data"
          ? "data"
          : location === "/voucher"
            ? "voucher"
            : "all";
  const pageFilter = routeCategory === "all" ? activeFilter : routeCategory;
  const filtered = products.filter(
    product =>
      (pageFilter === "all" || product.category === pageFilter) &&
      `${product.title} ${product.subtitle}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );
  return (
    <main>
      {!isCatalog && (
        <section className="container pt-10 sm:pt-16">
          <div className="hero-panel overflow-hidden">
            <div className="hero-copy">
              <div className="flex flex-wrap items-center gap-2">
                <span className="live-dot">
                  <span /> DEMO PREVIEW
                </span>
                <span className="hero-meta">DATA KATALOG DEMO</span>
              </div>
              <h1 className="mt-5 max-w-[680px] font-display text-[40px] font-semibold leading-[1.03] tracking-[-0.065em] text-white sm:text-[56px]">
                Top up jalan.
                <br />
                <span className="text-gradient">Mabar lanjut.</span>
              </h1>
              <p className="mt-5 max-w-[510px] text-[15px] leading-7 text-slate-300">
                Diamond, pulsa, dan voucher digital yang dikirim otomatis dalam
                hitungan detik. Satu tempat untuk semua kebutuhan digital kamu.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate("/games")}
                  className="button-primary button-large"
                >
                  Mulai top up <ArrowRight size={17} />
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="button-quiet button-large"
                >
                  Lihat transaksi
                </button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <BadgeCheck size={15} className="text-lime-300" /> Struktur
                  produk siap diintegrasikan
                </span>
                <span className="flex items-center gap-2">
                  <Clock3 size={15} className="text-cyan-300" /> Proses 10–30
                  detik
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck size={15} className="text-amber-300" /> Status
                  transaksi transparan
                </span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="hero-token hero-token-main">
                <Gamepad2 size={34} />
                <span>86</span>
                <small>DIAMONDS</small>
              </div>
              <div className="hero-float hero-float-top">
                <span className="float-icon float-icon-cyan">
                  <Check size={14} />
                </span>
                <span>
                  <b>Pesanan sukses</b>
                  <small>#GS-24891 · baru saja</small>
                </span>
              </div>
              <div className="hero-float hero-float-bottom">
                <span className="float-icon float-icon-amber">
                  <Zap size={15} />
                </span>
                <span>
                  <b>10 detik</b>
                  <small>rata-rata proses</small>
                </span>
              </div>
              <span className="hero-plus plus-one">+</span>
              <span className="hero-plus plus-two">+</span>
            </div>
          </div>
        </section>
      )}

      {!isCatalog && (
        <section className="container mt-14">
          <SectionHeading
            eyebrow="PILIH KEBUTUHANMU"
            title="Satu klik, langsung beres."
            copy="Mulai dari game favorit sampai kuota bulanan, semuanya sudah siap dalam satu alur yang ringkas."
          />
          <div className="category-grid">
            {categoryData.map(category => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => {
                    setActiveFilter(category.id);
                    navigate(category.route);
                  }}
                  className={`category-card bg-gradient-to-br ${category.color}`}
                >
                  <span className="category-icon">
                    <Icon size={22} />
                  </span>
                  <span className="mt-5 block text-[16px] font-semibold text-white">
                    {category.label}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-400">
                    {category.desc}
                  </span>
                  <span className="category-link">
                    Lihat produk <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="container mt-14 pb-16 sm:mt-20">
        {isCatalog ? (
          <>
            <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <button
                  onClick={() => navigate("/")}
                  className="mb-3 flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300"
                >
                  <ArrowRight size={13} className="rotate-180" /> Kembali ke
                  beranda
                </button>
                <p className="eyebrow">KATALOG DIGITAL</p>
                <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">
                  {routeCategory === "game"
                    ? "Voucher game"
                    : routeCategory === "pulsa"
                      ? "Pulsa semua operator"
                      : routeCategory === "data"
                        ? "Paket data pilihan"
                        : "Voucher digital"}
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  Harga transparan. Pilih nominal, isi detail, selesai.
                </p>
              </div>
              <div className="search-box">
                <Search size={17} />
                <Input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Cari produk..."
                />
              </div>
            </div>
            <div className="catalog-toolbar">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "all", label: "Semua" },
                  ...categoryData.map(item => ({
                    id: item.id,
                    label: item.label,
                  })),
                ].map(filter => (
                  <button
                    key={filter.id}
                    onClick={() => {
                      setActiveFilter(filter.id as ProductCategory | "all");
                      if (filter.id !== "all")
                        navigate(
                          categoryData.find(item => item.id === filter.id)
                            ?.route ?? "/games"
                        );
                    }}
                    className={`filter-chip ${pageFilter === filter.id ? "filter-chip-active" : ""}`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500">
                {filtered.length} produk tersedia
              </span>
            </div>
          </>
        ) : (
          <SectionHeading
            eyebrow="PRODUK TERPILIH"
            title="Yang lagi banyak dipakai."
            copy="Harga kompetitif, status jelas, dan pengiriman otomatis untuk kebutuhan digital harian."
            action="Lihat semua produk"
            onAction={() => navigate("/games")}
          />
        )}
        <div className="product-grid">
          {filtered.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelect}
            />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            <Search size={28} />
            <p>Produk tidak ditemukan</p>
            <span>Coba kata kunci atau kategori lain.</span>
          </div>
        )}
      </section>

      {!isCatalog && (
        <section className="container pb-14">
          <div className="provider-strip">
            <div>
              <p className="eyebrow">KATALOG & PROVIDER</p>
              <h2 className="mt-2 font-display text-[24px] font-semibold tracking-[-0.04em] text-white">
                Brand yang familiar, alur yang ringkas.
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                Tampilan produk dibuat lebih visual supaya pelanggan cepat
                mengenali game, operator, dan channel digital yang mereka pilih.
              </p>
            </div>
            <div className="provider-visuals">
              <div className="provider-visual-card">
                <img
                  src="/media/operators.webp"
                  alt="Logo operator Indonesia"
                />
                <span>
                  <b>Operator</b>
                  <small>Telkomsel · XL · Indosat & lainnya</small>
                </span>
              </div>
              <div className="provider-visual-card">
                <img src="/media/digiflazz.png" alt="Logo supplier digital" />
                <span>
                  <b>Supplier API</b>
                  <small>Channel produk digital</small>
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {!isCatalog && (
        <section className="container pb-20">
          <div className="trust-strip">
            <div className="trust-copy">
              <p className="eyebrow">DIBUAT UNTUK TRANSAKSI HARIAN</p>
              <h2 className="mt-2 max-w-[420px] font-display text-[25px] font-semibold tracking-[-0.04em] text-white">
                Semua status di satu layar.
              </h2>
              <p className="mt-3 max-w-[440px] text-sm leading-6 text-slate-400">
                Tidak perlu menebak-nebak. Dari pembayaran masuk sampai item
                terkirim, setiap langkah punya status dan bukti transaksi.
              </p>
              <button
                onClick={() => navigate("/dashboard")}
                className="button-quiet mt-6"
              >
                Buka dashboard <ArrowRight size={15} />
              </button>
            </div>
            <div className="trust-list">
              <div>
                <span className="trust-number">01</span>
                <div>
                  <b>Bayar sesuai pilihanmu</b>
                  <p>QRIS, virtual account, e-wallet, atau saldo akun.</p>
                </div>
              </div>
              <div>
                <span className="trust-number">02</span>
                <div>
                  <b>Provider dipantau</b>
                  <p>Harga dan ketersediaan disinkronkan berkala.</p>
                </div>
              </div>
              <div>
                <span className="trust-number">03</span>
                <div>
                  <b>Bukti selalu tersimpan</b>
                  <p>Invoice dan histori transaksi mudah diakses.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function Checkout({
  product,
  navigate,
  toast,
  setToast,
  onCompleted,
}: {
  product: Product | null;
  navigate: (path: string) => void;
  toast: (message: string) => void;
  setToast: (message: string) => void;
  onCompleted: (status: OrderStatus) => void;
}) {
  const selected = product ?? products[0];
  const isGame = selected.category === "game";
  const [identity, setIdentity] = useState("");
  const [server, setServer] = useState("");
  const [payment, setPayment] = useState("QRIS");
  const [status, setStatus] = useState<OrderStatus>("PENDING PAYMENT");
  const [busy, setBusy] = useState(false);
  const adminFee = 1500;
  const total = selected.price + adminFee;
  const pay = () => {
    if (!identity.trim()) {
      toast(
        isGame
          ? "Isi User ID terlebih dahulu."
          : "Isi nomor tujuan terlebih dahulu."
      );
      return;
    }
    setBusy(true);
    setStatus("PROCESSING");
    onCompleted("PROCESSING");
    window.setTimeout(() => {
      setStatus("SUCCESS");
      onCompleted("SUCCESS");
      setBusy(false);
      setToast("Pembayaran terverifikasi. Pesanan sedang dikirim.");
    }, 1300);
  };
  return (
    <main className="container pb-20 pt-9 sm:pt-14">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate("/games")}
            className="mb-3 flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300"
          >
            <ArrowRight size={13} className="rotate-180" /> Kembali ke katalog
          </button>
          <p className="eyebrow">CHECKOUT AMAN</p>
          <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">
            Selesaikan pesanan
          </h1>
        </div>
        <span className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
          <ShieldCheck size={15} className="text-lime-300" /> SSL secured
        </span>
      </div>
      <div className="checkout-steps">
        <span className="step-done">
          <Check size={13} /> Pilih produk
        </span>
        <span className="step-active">
          <span>2</span> Detail pesanan
        </span>
        <span>
          <span>3</span> Selesai
        </span>
      </div>
      <div className="checkout-layout">
        <section className="panel-card p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-5">
            <div>
              <p className="eyebrow">PRODUK PILIHAN</p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                {selected.title}
              </h2>
              <p className="mt-1 text-sm text-slate-400">{selected.subtitle}</p>
            </div>
            <div
              className={`product-art product-art-small bg-gradient-to-br ${selected.accent}`}
            >
              <selected.icon size={23} />
            </div>
          </div>
          <div className="mt-6">
            <p className="section-label">01 — DETAIL PENERIMA</p>
            <label className="field-label">
              {isGame ? "User ID" : "Nomor tujuan"}
              <span>Wajib</span>
            </label>
            <Input
              value={identity}
              onChange={event => setIdentity(event.target.value)}
              placeholder={
                isGame ? "Contoh: 123456789" : "Contoh: 0812 3456 7890"
              }
              className="form-input"
            />
            {isGame ? (
              <>
                <label className="field-label mt-5">
                  Server ID <em>Opsional</em>
                </label>
                <Input
                  value={server}
                  onChange={event => setServer(event.target.value)}
                  placeholder="Contoh: 1234"
                  className="form-input"
                />
                <p className="field-note">
                  <ShieldCheck size={13} /> Data akan divalidasi sebelum
                  diproses jika provider mendukung.
                </p>
              </>
            ) : (
              <p className="field-note">
                <ShieldCheck size={13} /> Pastikan nomor sudah benar. Produk
                digital yang sudah terkirim tidak dapat ditarik kembali.
              </p>
            )}
          </div>
          <div className="mt-8">
            <p className="section-label">02 — METODE PEMBAYARAN</p>
            <div className="payment-grid">
              {[
                {
                  id: "QRIS",
                  label: "QRIS",
                  desc: "Scan & bayar",
                  icon: QrCode,
                },
                {
                  id: "VA",
                  label: "Virtual account",
                  desc: "BCA, BNI, BRI",
                  icon: Landmark,
                },
                {
                  id: "E-WALLET",
                  label: "E-wallet",
                  desc: "GoPay, OVO, DANA",
                  icon: Wallet,
                },
                {
                  id: "SALDO",
                  label: "Saldo akun",
                  desc: "Rp125.000 tersedia",
                  icon: WalletCards,
                },
              ].map(method => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setPayment(method.id)}
                    className={`payment-option ${payment === method.id ? "payment-option-active" : ""}`}
                  >
                    <Icon size={19} />
                    <span>
                      <b>{method.label}</b>
                      <small>{method.desc}</small>
                    </span>
                    {payment === method.id && (
                      <Check size={15} className="ml-auto text-cyan-300" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        <aside className="checkout-summary">
          <div className="panel-card overflow-hidden">
            <div className="summary-head">
              <span>RINGKASAN PESANAN</span>
              <span className="summary-secure">
                <ShieldCheck size={13} /> Aman
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{selected.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selected.subtitle}
                  </p>
                </div>
                <span className="font-display text-sm font-semibold text-white">
                  {money.format(selected.price)}
                </span>
              </div>
              <div className="summary-line mt-5">
                <span>Harga produk</span>
                <b>{money.format(selected.price)}</b>
              </div>
              <div className="summary-line">
                <span>Biaya layanan</span>
                <b>{money.format(adminFee)}</b>
              </div>
              <div className="summary-total">
                <span>Total bayar</span>
                <b>{money.format(total)}</b>
              </div>
              <button
                disabled={busy || status === "SUCCESS"}
                onClick={pay}
                className="button-primary button-large mt-5 w-full justify-center"
              >
                {busy ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />{" "}
                    Memverifikasi...
                  </>
                ) : status === "SUCCESS" ? (
                  <>
                    <Check size={16} /> Pesanan dibuat
                  </>
                ) : (
                  <>
                    Bayar sekarang <ArrowRight size={16} />
                  </>
                )}
              </button>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-slate-500">
                <Clock3 size={13} className="mt-0.5 shrink-0" /> Selesaikan
                pembayaran dalam 15 menit. Harga dapat berubah mengikuti
                provider.
              </p>
            </div>
          </div>
          <div className="order-status-card mt-4">
            <div className="flex items-center justify-between">
              <p className="section-label !mb-0">STATUS ORDER DEMO</p>
              <StatusPill status={status} />
            </div>
            <p className="mt-4 text-sm font-semibold text-white">
              {status === "SUCCESS"
                ? "Pesanan berhasil dibuat"
                : status === "PROCESSING"
                  ? "Pembayaran sedang diproses"
                  : "Menunggu pembayaran"}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              {status === "SUCCESS"
                ? "Pada integrasi live, status supplier akan diperbarui otomatis."
                : status === "PROCESSING"
                  ? "Simulasi verifikasi sedang berjalan."
                  : "Selesaikan pembayaran untuk mengaktifkan proses supplier."}
            </p>
            {status === "SUCCESS" && (
              <button
                onClick={() => navigate("/invoice")}
                className="button-quiet mt-4 w-full justify-center"
              >
                Lihat invoice <ArrowRight size={14} />
              </button>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

function CustomerDashboard({
  location,
  navigate,
  status,
}: {
  location: string;
  navigate: (path: string) => void;
  status: OrderStatus;
}) {
  const nav = [
    { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { path: "/history", label: "Riwayat transaksi", icon: ReceiptText },
    { path: "/deposit", label: "Deposit saldo", icon: WalletCards },
    { path: "/profile", label: "Profil akun", icon: UserRound },
  ];
  const recentOrders = [
    {
      id: "GS-24891",
      name: "86 Diamonds · Mobile Legends",
      date: "Hari ini, 14:32",
      amount: 22000,
      status,
    },
    {
      id: "GS-24784",
      name: "Freedom Internet 10GB · Indosat",
      date: "Kemarin, 09:18",
      amount: 34000,
      status: "SUCCESS" as OrderStatus,
    },
    {
      id: "GS-24602",
      name: "Google Play 20K",
      date: "18 Nov 2026, 21:06",
      amount: 22900,
      status: "SUCCESS" as OrderStatus,
    },
  ];
  const activeLabel =
    nav.find(item => item.path === location)?.label ?? "Overview";
  return (
    <main className="container pb-20 pt-9 sm:pt-12">
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="dashboard-user">
            <div className="avatar avatar-cyan">RA</div>
            <div>
              <p className="text-sm font-semibold text-white">Raka Aditya</p>
              <p className="text-xs text-slate-500">Member sejak 2026</p>
            </div>
          </div>
          <div className="dashboard-balance">
            <p>Saldo tersedia</p>
            <strong>{money.format(125000)}</strong>
            <button onClick={() => navigate("/deposit")}>
              <Plus size={14} /> Isi saldo
            </button>
          </div>
          <nav className="mt-5">
            {nav.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`dash-nav-item ${location === item.path ? "dash-nav-active" : ""}`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-7 border-t border-white/[0.07] pt-5">
            <button className="dash-nav-item">
              <LifeBuoy size={16} /> Pusat bantuan
            </button>
            <button
              onClick={() => navigate("/admin")}
              className="dash-nav-item text-amber-200/80"
            >
              <PanelLeft size={16} /> Mode admin demo
            </button>
          </div>
        </aside>
        <section className="dashboard-content">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{activeLabel.toUpperCase()}</p>
              <h1 className="mt-2 font-display text-[30px] font-semibold tracking-[-0.05em] text-white">
                {location === "/dashboard" ? "Halo, Raka." : activeLabel}
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                {location === "/dashboard"
                  ? "Semua aktivitas digital kamu, terpantau."
                  : "Kelola kebutuhan digitalmu dari satu tempat."}
              </p>
            </div>
            <button className="icon-button hidden sm:flex">
              <Bell size={17} />
            </button>
          </div>
          {location === "/dashboard" && (
            <>
              <div className="metric-grid">
                <div className="metric-card">
                  <span className="metric-icon metric-icon-cyan">
                    <Wallet size={17} />
                  </span>
                  <p>Total pembelian</p>
                  <strong>Rp 468.500</strong>
                  <small>
                    <TrendingUp size={12} /> +18,4% bulan ini
                  </small>
                </div>
                <div className="metric-card">
                  <span className="metric-icon metric-icon-amber">
                    <Zap size={17} />
                  </span>
                  <p>Transaksi sukses</p>
                  <strong>24 order</strong>
                  <small>
                    <CircleCheckBig size={12} /> 100% terkirim
                  </small>
                </div>
                <div className="metric-card">
                  <span className="metric-icon metric-icon-violet">
                    <TicketPercent size={17} />
                  </span>
                  <p>Hemat dengan promo</p>
                  <strong>Rp 36.200</strong>
                  <small>Sejak bergabung</small>
                </div>
              </div>
              <div className="dashboard-section mt-6">
                <div className="section-row">
                  <div>
                    <p className="section-label !mb-1">AKTIVITAS TERBARU</p>
                    <h2 className="font-display text-lg font-semibold text-white">
                      Order terakhir
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("/history")}
                    className="button-quiet"
                  >
                    Lihat semua <ArrowRight size={14} />
                  </button>
                </div>
                <div className="order-list">
                  {recentOrders.map(order => (
                    <div className="order-row" key={order.id}>
                      <div className="order-product-icon">
                        <Gamepad2 size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {order.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {order.id} · {order.date}
                        </p>
                      </div>
                      <div className="hidden text-right sm:block">
                        <p className="font-display text-sm font-semibold text-white">
                          {money.format(order.amount)}
                        </p>
                        <div className="mt-1">
                          <StatusPill status={order.status} />
                        </div>
                      </div>
                      <MoreHorizontal size={17} className="text-slate-600" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="dashboard-section mt-6">
                <div className="section-row">
                  <div>
                    <p className="section-label !mb-1">RESELLER</p>
                    <h2 className="font-display text-lg font-semibold text-white">
                      Naikkan margin kamu
                    </h2>
                  </div>
                  <span className="level-chip">LEVEL 01</span>
                </div>
                <div className="reseller-banner">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Harga khusus mulai dari 10 transaksi/bulan.
                    </p>
                    <p className="mt-1 max-w-md text-xs leading-5 text-slate-400">
                      Daftar sebagai reseller untuk akses harga grosir, komisi,
                      dan laporan penjualan.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/profile")}
                    className="button-primary button-small"
                  >
                    Pelajari <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
          {location === "/history" && (
            <div className="dashboard-section">
              <div className="section-row">
                <div>
                  <p className="section-label !mb-1">RIWAYAT</p>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Semua transaksi
                  </h2>
                </div>
                <button className="filter-chip">
                  <ChevronDown size={14} /> 30 hari terakhir
                </button>
              </div>
              <div className="order-list">
                {[
                  ...recentOrders,
                  {
                    id: "GS-24421",
                    name: "15.000 Pulsa · Telkomsel",
                    date: "12 Nov 2026, 08:40",
                    amount: 15800,
                    status: "SUCCESS" as OrderStatus,
                  },
                ].map(order => (
                  <div className="order-row" key={order.id}>
                    <div className="order-product-icon">
                      <ReceiptText size={17} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {order.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {order.id} · {order.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-sm font-semibold text-white">
                        {money.format(order.amount)}
                      </p>
                      <div className="mt-1">
                        <StatusPill status={order.status} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {location === "/deposit" && <DepositPage />}
          {location === "/profile" && <ProfilePage />}
        </section>
      </div>
    </main>
  );
}

function DepositPage() {
  return (
    <div className="dashboard-section">
      <p className="section-label !mb-1">DOMPET DIGITAL</p>
      <h2 className="font-display text-lg font-semibold text-white">
        Isi saldo lebih praktis
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
        Gunakan saldo untuk checkout lebih cepat dan dapatkan harga reseller
        setelah akunmu disetujui.
      </p>
      <div className="deposit-balance-card mt-6">
        <div>
          <p className="text-xs text-slate-400">Saldo aktif</p>
          <strong>{money.format(125000)}</strong>
          <p className="mt-2 text-xs text-lime-300">
            <CircleCheckBig size={13} /> Tidak ada saldo tertahan
          </p>
        </div>
        <WalletCards size={42} className="text-cyan-300/60" />
      </div>
      <p className="section-label mt-8">PILIH NOMINAL</p>
      <div className="deposit-grid">
        {[50000, 100000, 250000, 500000].map(value => (
          <button key={value} className="deposit-option">
            <Plus size={15} />
            {money.format(value)}
          </button>
        ))}
      </div>
      <button className="button-primary button-large mt-5">
        <CreditCard size={16} /> Lanjutkan deposit
      </button>
    </div>
  );
}
function ProfilePage() {
  return (
    <div className="dashboard-section">
      <p className="section-label !mb-1">PENGATURAN AKUN</p>
      <h2 className="font-display text-lg font-semibold text-white">
        Profil & reseller
      </h2>
      <div className="profile-head mt-6">
        <div className="avatar avatar-cyan avatar-large">RA</div>
        <div>
          <p className="text-base font-semibold text-white">Raka Aditya</p>
          <p className="mt-1 text-sm text-slate-400">raka.aditya@email.com</p>
          <span className="level-chip mt-3 inline-flex">MEMBER</span>
        </div>
      </div>
      <div className="profile-form mt-7">
        <label className="field-label">Nama lengkap</label>
        <Input defaultValue="Raka Aditya" className="form-input" />
        <label className="field-label mt-5">Nomor WhatsApp</label>
        <Input defaultValue="0812 3456 7890" className="form-input" />
        <button className="button-primary mt-6">
          Simpan perubahan <Check size={15} />
        </button>
      </div>
    </div>
  );
}

function Invoice({
  navigate,
  status,
}: {
  navigate: (path: string) => void;
  status: OrderStatus;
}) {
  return (
    <main className="container pb-20 pt-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <span className="success-orbit">
            <CircleCheckBig size={28} />
          </span>
          <p className="eyebrow mt-5">RINGKASAN ORDER DEMO</p>
          <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.05em] text-white">
            Pesanan kamu diproses.
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Simpan nomor transaksi ini untuk pengecekan status atau bantuan.
          </p>
        </div>
        <div className="panel-card overflow-hidden">
          <div className="invoice-top">
            <div>
              <p className="text-xs text-slate-400">NOMOR TRANSAKSI</p>
              <p className="mt-1 font-display text-lg font-semibold text-white">
                GS-24891
              </p>
            </div>
            <button
              onClick={() => navigator.clipboard?.writeText("GS-24891")}
              className="button-quiet"
            >
              <Copy size={14} /> Salin
            </button>
          </div>
          <div className="p-6 sm:p-8">
            <div className="invoice-status">
              <div>
                <p className="text-sm font-semibold text-white">
                  86 Diamonds · Mobile Legends
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  User ID 123456789 · Server 1234
                </p>
              </div>
              <StatusPill status={status} />
            </div>
            <div className="invoice-lines mt-7">
              <div>
                <span>Harga produk</span>
                <b>{money.format(20500)}</b>
              </div>
              <div>
                <span>Biaya layanan</span>
                <b>{money.format(1500)}</b>
              </div>
              <div className="invoice-total">
                <span>Total</span>
                <b>{money.format(22000)}</b>
              </div>
            </div>
            <div className="invoice-note mt-7">
              <ShieldCheck size={17} />
              <div>
                <p className="text-sm font-medium text-white">
                  Pembayaran terlindungi
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Pada integrasi live, status supplier akan diperbarui otomatis.
                  Untuk preview ini, status tersimpan selama sesi berjalan.
                </p>
              </div>
            </div>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <button
                onClick={() => navigate("/dashboard")}
                className="button-primary button-large flex-1"
              >
                Ke dashboard <ArrowRight size={16} />
              </button>
              <button
                onClick={() => navigate("/games")}
                className="button-quiet button-large flex-1 justify-center"
              >
                Top up lagi
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function AdminDashboard({
  location,
  navigate,
}: {
  location: string;
  navigate: (path: string) => void;
}) {
  const [section, setSection] = useState(
    location === "/admin" ? "overview" : location.replace("/admin/", "")
  );
  const sideItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      path: "/admin",
    },
    { id: "products", label: "Produk", icon: Package, path: "/admin/products" },
    {
      id: "orders",
      label: "Transaksi",
      icon: ReceiptText,
      path: "/admin/orders",
    },
    {
      id: "payments",
      label: "Pembayaran",
      icon: CreditCard,
      path: "/admin/payments",
    },
    {
      id: "resellers",
      label: "Reseller",
      icon: UserRound,
      path: "/admin/resellers",
    },
    {
      id: "reports",
      label: "Laporan",
      icon: BarChart3,
      path: "/admin/reports",
    },
    {
      id: "settings",
      label: "Pengaturan",
      icon: Settings2,
      path: "/admin/settings",
    },
  ];
  useEffect(
    () =>
      setSection(
        location === "/admin" ? "overview" : location.replace("/admin/", "")
      ),
    [location]
  );
  const go = (item: (typeof sideItems)[number]) => {
    setSection(item.id);
    navigate(item.path);
  };
  return (
    <main className="container pb-20 pt-9 sm:pt-12">
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-console-label">
            <span className="console-dot" /> OPERATOR CONSOLE
          </div>
          <div className="admin-profile">
            <div className="avatar avatar-amber">AD</div>
            <div>
              <p className="text-sm font-semibold text-white">Admin Demo</p>
              <p className="text-xs text-slate-500">Owner access</p>
            </div>
          </div>
          <nav className="mt-7">
            {sideItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => go(item)}
                  className={`dash-nav-item ${section === item.id ? "dash-nav-active" : ""}`}
                >
                  <Icon size={16} />
                  {item.label}
                  {item.id === "orders" && <span className="nav-count">8</span>}
                </button>
              );
            })}
          </nav>
          <div className="admin-health">
            <div className="flex items-center justify-between">
              <span className="section-label !mb-0">SYSTEM HEALTH</span>
              <span className="health-dot" />
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              Semua service demo berjalan normal.
            </p>
            <div className="mt-3 flex gap-1.5">
              <span className="health-bar" />
              <span className="health-bar" />
              <span className="health-bar" />
            </div>
          </div>
        </aside>
        <section className="admin-content">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">
                {section === "overview"
                  ? "OPERATOR OVERVIEW"
                  : section.toUpperCase()}
              </p>
              <h1 className="mt-2 font-display text-[30px] font-semibold tracking-[-0.05em] text-white">
                {section === "overview"
                  ? "Pusat kendali Gamestone."
                  : (sideItems.find(item => item.id === section)?.label ??
                    "Admin")}
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Pantau performa, transaksi, dan kesiapan integrasi provider
                dalam satu layar.
              </p>
            </div>
            <div className="flex gap-2">
              <button className="icon-button">
                <Bell size={17} />
              </button>
              <button className="button-primary">
                <Plus size={15} /> Tambah produk
              </button>
            </div>
          </div>
          {section === "overview" ? (
            <AdminOverview navigate={navigate} />
          ) : (
            <AdminSection section={section} />
          )}
        </section>
      </div>
    </main>
  );
}

function AdminOverview({ navigate }: { navigate: (path: string) => void }) {
  const stats = [
    {
      label: "Omzet hari ini",
      value: "Rp 18,4 jt",
      delta: "+12,8%",
      icon: CircleDollarSign,
      tone: "cyan",
    },
    {
      label: "Profit bersih",
      value: "Rp 2,9 jt",
      delta: "+8,4%",
      icon: TrendingUp,
      tone: "amber",
    },
    {
      label: "Transaksi sukses",
      value: "1.248",
      delta: "+18,2%",
      icon: CircleCheckBig,
      tone: "lime",
    },
    {
      label: "Saldo supplier",
      value: "Rp 42,6 jt",
      delta: "3 provider",
      icon: Landmark,
      tone: "violet",
    },
  ];
  const orders = [
    {
      id: "GS-24891",
      customer: "Raka Aditya",
      product: "86 Diamonds · MLBB",
      amount: "Rp22.000",
      status: "SUCCESS" as OrderStatus,
    },
    {
      id: "GS-24890",
      customer: "Nadia Putri",
      product: "15.000 Pulsa · Telkomsel",
      amount: "Rp15.800",
      status: "PROCESSING" as OrderStatus,
    },
    {
      id: "GS-24889",
      customer: "Bima Fajar",
      product: "60 UC · PUBG Mobile",
      amount: "Rp16.000",
      status: "PENDING PAYMENT" as OrderStatus,
    },
    {
      id: "GS-24888",
      customer: "Salsa N",
      product: "Freedom 10GB · Indosat",
      amount: "Rp34.000",
      status: "SUCCESS" as OrderStatus,
    },
  ];
  return (
    <>
      <div className="admin-stat-grid">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div className="admin-stat" key={stat.label}>
              <div className={`admin-stat-icon stat-${stat.tone}`}>
                <Icon size={17} />
              </div>
              <p>{stat.label}</p>
              <strong>{stat.value}</strong>
              <small>
                <TrendingUp size={11} /> {stat.delta}
              </small>
            </div>
          );
        })}
      </div>
      <div className="admin-main-grid mt-6">
        <div className="admin-panel">
          <div className="section-row">
            <div>
              <p className="section-label !mb-1">PERFORMA PENJUALAN</p>
              <h2 className="font-display text-lg font-semibold text-white">
                Omzet 7 hari terakhir
              </h2>
            </div>
            <button className="filter-chip">
              Minggu ini <ChevronDown size={13} />
            </button>
          </div>
          <div className="chart-wrap">
            <div className="chart-y">
              <span>20 jt</span>
              <span>15 jt</span>
              <span>10 jt</span>
              <span>5 jt</span>
              <span>0</span>
            </div>
            <div className="chart-area">
              <div className="chart-grid-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <svg
                viewBox="0 0 650 220"
                preserveAspectRatio="none"
                className="chart-svg"
              >
                <defs>
                  <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#46d6e8" stopOpacity=".28" />
                    <stop offset="100%" stopColor="#46d6e8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 170 C60 156 80 160 125 132 S200 144 240 100 S320 118 360 92 S430 90 470 57 S535 83 580 40 S620 54 650 22 L650 220 L0 220Z"
                  fill="url(#chart-fill)"
                />
                <path
                  d="M0 170 C60 156 80 160 125 132 S200 144 240 100 S320 118 360 92 S430 90 470 57 S535 83 580 40 S620 54 650 22"
                  fill="none"
                  stroke="#46d6e8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <div className="chart-x">
                <span>Sen</span>
                <span>Sel</span>
                <span>Rab</span>
                <span>Kam</span>
                <span>Jum</span>
                <span>Sab</span>
                <span>Min</span>
              </div>
            </div>
          </div>
        </div>
        <div className="admin-panel">
          <div className="section-row">
            <div>
              <p className="section-label !mb-1">SUPPLIER STATUS</p>
              <h2 className="font-display text-lg font-semibold text-white">
                Provider aktif
              </h2>
            </div>
            <button className="icon-button">
              <MoreHorizontal size={17} />
            </button>
          </div>
          <div className="supplier-list">
            <div>
              <span className="supplier-logo supplier-logo-blue">D</span>
              <span>
                <b>Digiflazz</b>
                <small>Game & pulsa</small>
              </span>
              <em className="service-online">Online</em>
            </div>
            <div>
              <span className="supplier-logo supplier-logo-amber">V</span>
              <span>
                <b>VIP Reseller</b>
                <small>Voucher digital</small>
              </span>
              <em className="service-online">Online</em>
            </div>
            <div>
              <span className="supplier-logo supplier-logo-violet">I</span>
              <span>
                <b>IAK</b>
                <small>Paket data</small>
              </span>
              <em className="service-warning">Syncing</em>
            </div>
          </div>
          <button
            onClick={() => navigate("/admin/settings")}
            className="button-quiet mt-5 w-full justify-center"
          >
            Kelola provider <ArrowRight size={14} />
          </button>
        </div>
      </div>
      <div className="admin-panel mt-6">
        <div className="section-row">
          <div>
            <p className="section-label !mb-1">TRANSAKSI TERBARU</p>
            <h2 className="font-display text-lg font-semibold text-white">
              Order masuk hari ini
            </h2>
          </div>
          <button
            onClick={() => navigate("/admin/orders")}
            className="button-quiet"
          >
            Semua transaksi <ArrowRight size={14} />
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th>Total</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td className="font-display text-xs text-cyan-200">
                    {order.id}
                  </td>
                  <td>{order.customer}</td>
                  <td className="text-slate-400">{order.product}</td>
                  <td className="font-display text-white">{order.amount}</td>
                  <td>
                    <StatusPill status={order.status} />
                  </td>
                  <td>
                    <MoreHorizontal size={16} className="text-slate-600" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
function AdminSection({ section }: { section: string }) {
  const copy: Record<string, { title: string; desc: string }> = {
    products: {
      title: "Katalog & margin produk",
      desc: "Sinkronkan produk provider, atur harga jual, dan pantau stok virtual.",
    },
    orders: {
      title: "Monitoring transaksi",
      desc: "Lacak status payment, supplier, retry, dan penyelesaian order.",
    },
    payments: {
      title: "Rekonsiliasi pembayaran",
      desc: "Pantau QRIS, virtual account, biaya admin, refund, dan settlement.",
    },
    resellers: {
      title: "Jaringan reseller",
      desc: "Kelola level, saldo, harga grosir, dan performa mitra.",
    },
    reports: {
      title: "Laporan bisnis",
      desc: "Omzet, HPP, biaya gateway, profit, dan export laporan.",
    },
    settings: {
      title: "Integrasi & keamanan",
      desc: "Konfigurasi provider API, webhook signature, role, dan audit log.",
    },
  };
  const data = copy[section] ?? copy.products;
  return (
    <div className="admin-panel empty-admin">
      <div className="empty-admin-icon">
        <Settings2 size={25} />
      </div>
      <h2 className="mt-5 font-display text-xl font-semibold text-white">
        {data.title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
        {data.desc}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <span className="status-pill pill-cyan">
          <ShieldCheck size={13} /> Siap dikembangkan
        </span>
        <span className="status-pill pill-amber">
          <Clock3 size={13} /> Provider belum dikunci
        </span>
      </div>
      <p className="mt-7 max-w-lg text-xs leading-5 text-slate-500">
        Surface operasional sudah disiapkan sebagai bagian dari MVP. Tahap
        berikutnya menyambungkan mutation database, supplier API, payment
        webhook, dan ledger ke modul ini.
      </p>
    </div>
  );
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<ProductCategory | "all">(
    "all"
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderStatus, setOrderStatus] =
    useState<OrderStatus>("PENDING PAYMENT");
  const [toastMessage, setToastMessage] = useState("");
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(""), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);
  const navigate = (path: string) => {
    setLocation(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleLogin = () => {
    try {
      startLogin();
    } catch {
      setToastMessage(
        "Login provider belum dikonfigurasi pada environment ini."
      );
    }
  };
  const selectProduct = (product: Product) => {
    setSelectedProduct(product);
    setOrderStatus("PENDING PAYMENT");
    navigate("/checkout");
  };
  const isAdmin = location.startsWith("/admin");
  const isCheckout = location === "/checkout";
  const isInvoice = location === "/invoice";
  const isDashboard = [
    "/dashboard",
    "/history",
    "/deposit",
    "/profile",
  ].includes(location);
  return (
    <div className="min-h-screen bg-[#07101f] text-slate-100">
      <div className="site-grid" />
      <Header location={location} navigate={navigate} onLogin={handleLogin} />
      {isAdmin ? (
        <AdminDashboard location={location} navigate={navigate} />
      ) : isCheckout ? (
        <Checkout
          product={selectedProduct}
          navigate={navigate}
          toast={setToastMessage}
          setToast={setToastMessage}
          onCompleted={setOrderStatus}
        />
      ) : isInvoice ? (
        <Invoice navigate={navigate} status={orderStatus} />
      ) : isDashboard ? (
        <CustomerDashboard
          location={location}
          navigate={navigate}
          status={orderStatus}
        />
      ) : (
        <Storefront
          location={location}
          navigate={navigate}
          onSelect={selectProduct}
          query={query}
          setQuery={setQuery}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
        />
      )}
      <footer className="border-t border-white/[0.07] bg-[#050b15]/75">
        <div className="container flex flex-col justify-between gap-5 py-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>Top up digital, tanpa drama.</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <button
              onClick={() => navigate("/admin")}
              className="hover:text-slate-300"
            >
              Admin demo
            </button>
            <button className="hover:text-slate-300">Pusat bantuan</button>
            <span>© 2026 Gamestone</span>
          </div>
        </div>
      </footer>
      {toastMessage && (
        <div className="toast-message">
          <CircleCheckBig size={17} className="text-lime-300" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
