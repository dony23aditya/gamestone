# Rencana Implementasi Gamestone

## Tujuan produk
Gamestone adalah storefront digital untuk top up game, pulsa, paket data, dan voucher digital. Iterasi pertama memprioritaskan pengalaman pembelian yang cepat dan dapat dipercaya: katalog, pencarian, checkout, status transaksi, dashboard pelanggan, dan dashboard admin. Data demo dipakai agar alur bisa ditinjau sekarang; kredensial payment gateway dan supplier akan disambungkan setelah provider dipilih.

## Keputusan desain

### Arah visual yang dipertimbangkan
- **Neon Arcade Commerce** (0.07): dark gaming, panel neon, dan navigasi cepat.
- **Clean Fintech Utility** (0.06): putih-biru, tabel padat, dan fokus operasional.
- **Midnight Marketplace** (0.08): navy editorial, aksen amber, dan kartu katalog yang hangat.

**Pilihan:** Midnight Marketplace — hybrid gaming dan marketplace sesuai brief pengguna.

- **Design Movement:** editorial digital commerce dengan sentuhan arcade modern; rapi seperti fintech tetapi berenergi seperti storefront game.
- **Core Principles:** transaksi harus terbaca dalam sekali lihat; kategori dan status selalu dekat dengan konteks; aksen warna dipakai untuk tindakan dan status, bukan dekorasi berlebih; layout responsif tetap nyaman di ponsel.
- **Color Philosophy:** midnight navy memberi rasa aman untuk pembayaran, cyan menandai aksi dan navigasi, amber menjadi signature brand color untuk momentum promo, dan slate menjaga panel tetap tenang.
- **Layout Paradigm:** hero asimetris dengan rail kategori di kiri dan katalog mengalir ke bawah; dashboard memakai rail navigasi compact dan area kerja lebar.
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
- `Home.tsx` menjadi shell aplikasi yang menjaga state keranjang/checkout selama sesi demo dan merender storefront, katalog per kategori, checkout, dashboard pelanggan, dan dashboard admin.
- `index.css` memuat token warna, font fallback, surface, grid overlay, responsive breakpoints, dan utilitas khusus dashboard.
- `App.tsx` meneruskan seluruh route storefront ke shell yang sama agar navigasi tidak kehilangan konteks demo.
- `/manus-routes.json` mendeklarasikan route pelanggan/admin untuk platform preview.
- Server tetap memakai health endpoint dan tRPC starter. Integrasi payment gateway/supplier tidak dipalsukan; tombol checkout menampilkan state simulasi dan titik sambung yang siap diganti dengan mutation/API nyata.

## Struktur folder utama
- `client/src/pages/Home.tsx` — shell UI dan mock domain state.
- `client/src/App.tsx` — boundary routing.
- `client/src/index.css` — sistem visual Gamestone.
- `client/public/manus-routes.json` — manifest route yang disajikan langsung oleh Vite dan build.
- `server/routers.ts` — router tRPC yang tetap siap diperluas untuk catalog/order/payment.
- `drizzle/schema.ts` — skema awal autentikasi; domain tables ditambahkan saat provider dan model settlement dikunci.

## Urutan delivery
1. Storefront dan katalog yang bisa dinavigasi.
2. Checkout dan simulasi status order yang dapat ditinjau.
3. Dashboard pelanggan dan admin.
4. Typecheck/build, route manifest, dan preview runtime.
5. Tahap berikutnya: schema domain + mutation tRPC, payment gateway, supplier API, webhook signature, retry/idempotency, dan settlement ledger.
