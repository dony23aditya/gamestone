# TODO Gamestone

## Storefront pelanggan
- [ ] Beranda menampilkan wordmark Gamestone, navigasi kategori Game/Pulsa/Data/Voucher, CTA login, hero dengan status provider, serta kategori utama.
- [ ] Katalog menampilkan produk game, pulsa, paket data, dan voucher digital dengan harga, label populer/promo, pencarian, filter kategori, serta status ketersediaan.
- [ ] Pelanggan dapat memilih produk dan melanjutkan ke checkout dari kartu produk.

## Checkout dan order lifecycle
- [ ] Checkout menampilkan ringkasan produk, field identitas yang relevan, metode QRIS/VA/e-wallet/saldo, biaya admin, total, dan batas waktu pembayaran.
- [ ] Setelah tindakan pembayaran, UI menampilkan nomor order, status `PENDING PAYMENT`/`PROCESSING`/`SUCCESS` secara eksplisit dan tidak mengklaim provider nyata telah menerima order.
- [ ] State demo memiliki retry/cek status dan riwayat order yang dapat ditinjau.

## Dashboard pelanggan dan reseller
- [ ] Dashboard pelanggan menampilkan saldo, shortcut deposit, ringkasan order, status order terakhir, dan aktivitas transaksi.
- [ ] Area reseller menampilkan level, harga khusus, komisi, dan CTA daftar/upgrade tanpa mengekspos secret provider.

## Dashboard administrator
- [ ] Admin menampilkan omzet, profit, transaksi sukses, saldo mengendap, grafik performa, tabel order terbaru, dan status supplier/payment gateway.
- [ ] Admin memiliki navigasi untuk produk, transaksi, pembayaran, reseller, laporan, dan pengaturan sebagai surface operasional.

## Quality dan platform
- [ ] Seluruh route UI dideklarasikan di `public/manus-routes.json`.
- [ ] UI responsive untuk desktop dan mobile, dengan typography Plus Jakarta Sans/Space Grotesk fallback dan palette midnight/cyan/amber.
- [ ] TypeScript check dan production build berhasil.
- [ ] Koneksi provider nyata, webhook signature, idempotency, retry supplier, ledger, dan migration domain dicatat sebagai tahap implementasi berikutnya, bukan disimulasikan sebagai transaksi live.
