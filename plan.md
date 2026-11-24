# Rencana Implementasi Gamestone

## Tujuan produk
Gamestone adalah storefront digital untuk top up game, pulsa, paket data, dan voucher digital. Iterasi pertama memprioritaskan pengalaman pembelian yang cepat dan dapat dipercaya: katalog, pencarian, checkout, status transaksi, dashboard pelanggan, dan dashboard admin. Data demo dipakai agar alur bisa ditinjau sekarang; kredensial payment gateway dan supplier akan disambungkan setelah provider dipilih.

Iterasi ini mengubah MVP menjadi aplikasi yang bisa diuji end-to-end: pengguna memilih mode User/Admin, masuk melalui OAuth yang mendukung akun Google atau melalui akun email/password, katalog dibaca dari database, checkout membuat order persisten, dan admin dapat melakukan CRUD produk serta memantau order. Fulfillment saat ini memakai adapter simulator yang menyimpan status `PENDING PAYMENT` lalu `PROCESSING` hingga `SUCCESS`; adapter payment gateway dan supplier nyata tetap menunggu kredensial provider.

## Keputusan desain

### Arah visual yang dipertimbangkan
- **Neon Arcade Commerce** (0.07): dark gaming, panel neon, dan navigasi cepat.
- **Clean Fintech Utility** (0.06): putih-biru, tabel padat, dan fokus operasional.
- **Light Voucher Marketplace** (0.08): storefront terang, kartu produk visual, banner lembut, dan hierarki kategori yang cepat dipindai.

**Pilihan:** Light Voucher Marketplace — mengikuti referensi marketplace voucher yang diberikan pengguna, tetapi tetap mempertahankan aksen cyan/amber Gamestone.

- **Design Movement:** marketplace digital terang dengan kartu katalog yang menonjolkan gambar produk dan provider.
- **Core Principles:** produk dikenali dari gambar sebelum membaca judul; harga dan diskon terbaca dalam sekali lihat; kategori dan provider selalu dekat dengan konteks; layout responsif tetap nyaman di ponsel.
- **Color Philosophy:** putih dan misty blue memberi rasa aman dan ringan, cyan menjadi warna aksi/top up, amber menandai promo, dan slate menjaga teks operasional tetap tenang.
- **Layout Paradigm:** header storefront ringkas, hero banner terang, rail kategori, grid produk bergambar, lalu provider rail sebelum trust strip; dashboard memakai rail navigasi compact dan area kerja lebar.
- **Signature Elements:** wordmark berbentuk token dengan notch, garis scan tipis di permukaan panel, dan chip status berbentuk kapsul untuk harga/proses transaksi.
- **Interaction Philosophy:** setiap klik memberi respons langsung melalui state aktif, perubahan harga, atau toast; checkout memakai langkah linear yang minim distraksi.
- **Animation:** entrance halus 180–260ms, hover kartu menaikkan panel 2px, shimmer hanya untuk status proses, tanpa animasi loop yang mengganggu checkout.
- **Typography System:** Plus Jakarta Sans untuk UI/body, Space Grotesk untuk angka, harga, dan heading pendek; hierarchy tegas dengan label uppercase kecil dan line-height lega.
- **Brand Essence:** “jalur paling ringkas dari saldo ke item game” untuk gamer, pelanggan pulsa, dan reseller; cepat, terang, tepercaya.
- **Brand Voice:** ringkas, yakin, tidak berteriak. Contoh: “Top up jalan. Mabar lanjut.” dan “Bayar sekali, status terpantau.”
- **Wordmark & Logo:** token persegi membulat dengan notch diagonal dan dua titik orbit; wordmark GAMestone memakai huruf kapital kecil dengan potongan diagonal pada huruf A.
- **Signature Brand Color:** amber `#f5b544`, dipakai sebagai penanda promo dan karakter Gamestone.

## Implementasi
- Frontend React + TypeScript + Tailwind, memakai Wouter untuk route state.
- `Home.tsx` menjadi shell aplikasi yang merender storefront, katalog database, checkout, login/registrasi single-login, dashboard pelanggan, dashboard agen/loket, dan dashboard admin.
- `index.css` memuat token light marketplace, font fallback, surface, grid overlay, responsive breakpoints, dan utilitas khusus dashboard.
- `client/public/media/` menyimpan gambar katalog dan provider yang dipakai oleh kartu produk serta provider rail.
- `App.tsx` meneruskan seluruh route storefront ke shell yang sama agar navigasi tidak kehilangan konteks demo.
- `/manus-routes.json` mendeklarasikan route pelanggan/admin untuk platform preview.
- `server/routers.ts` menyediakan auth Google/OAuth, registrasi/login email dengan `accountType` customer/agent, catalog query, public site content, order mutation prabayar/pascabayar, order history, wallet deposit/ledger, dan admin-only content/product/order/user/deposit query.
- `drizzle/schema.ts` menyimpan password hash akun lokal, produk dengan harga modal, konten website key/value, order, deposit, ledger saldo, dan status akun. Session lokal memakai JWT cookie yang sama dengan OAuth dan tetap `SameSite=None; Secure` untuk Preview.
- Fulfillment simulator menjalankan alur persisten `PENDING PAYMENT` → `PROCESSING` → `SUCCESS` setelah checkout; copy UI menyatakan simulator dengan jelas sampai credential payment/supplier live tersedia.

## Struktur folder utama
- `client/src/pages/Home.tsx` — shell UI dan mock domain state.
- `client/src/App.tsx` — boundary routing.
- `client/src/index.css` — sistem visual Gamestone.
- `client/public/manus-routes.json` — manifest route yang disajikan langsung oleh Vite dan build.
- `server/routers.ts` — router auth, catalog, order, dan admin CRUD.
- `drizzle/schema.ts` — user, product, dan order tables.

## Urutan delivery
1. Storefront dan katalog yang bisa dinavigasi.
2. Checkout dan simulasi status order yang dapat ditinjau.
3. Dashboard pelanggan dan admin.
4. Typecheck/build, route manifest, dan preview runtime.
5. Auth dan role gate User/Admin, termasuk Google OAuth, fallback email/password, single-login auto-routing, serta dashboard customer/agen/admin.
6. Catalog/order database, checkout mutation, dashboard history, dan simulator fulfillment.
7. Admin product CRUD dan monitoring order.
8. Tahap lanjutan: payment gateway, supplier API, webhook signature, retry/idempotency, refund/audit, KYC/security, dan fitur afiliasi.

## Referensi visual dan aset
Referensi storefront yang diberikan pengguna adalah Lapakgaming Indonesia: https://www.lapakgaming.com/id-id. Pola yang diambil adalah header kategori ringkas, area produk populer dengan label promo, kartu produk berbasis gambar, serta pengelompokan voucher/game/operator.

Aset katalog yang dipakai pada preview berasal dari hasil pencarian gambar yang disalin ke `client/public/media/`: MLBB (`https://files.manuscdn.com/search-media/310519663063667672/qaC1KAvypXDgxLHC8AiMV7/okibjjPLZthcFyerv8Nei6.png`), Free Fire (`https://files.manuscdn.com/search-media/310519663063667672/qaC1KAvypXDgxLHC8AiMV7/vDDThNcN487fZg9M9AUJzC.png`), PUBG Mobile (`https://files.manuscdn.com/search-media/310519663063667672/qaC1KAvypXDgxLHC8AiMV7/NadfKgf9g9ScbU5Mrmo86f.jpg`), Genshin Impact (`https://files.manuscdn.com/search-media/310519663063667672/qaC1KAvypXDgxLHC8AiMV7/yEeVNMGwByfaPXUhUv3GrV.jpg`), operator Indonesia (`https://files.manuscdn.com/search-media/310519663063667672/qaC1KAvypXDgxLHC8AiMV7/YRwT7k2maVF8Kbf6nmjeXa.webp`), dan Digiflazz (`https://files.manuscdn.com/search-media/310519663063667672/qaC1KAvypXDgxLHC8AiMV7/msVAhxzakF5rn7RvxE6ZD9.png`). Lisensi/izin komersial aset eksternal perlu dikonfirmasi sebelum peluncuran publik; aset dapat diganti dengan aset resmi provider saat integrasi final.
