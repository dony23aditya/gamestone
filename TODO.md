# TODO Gamestone

## Akses dan autentikasi
- [x] Single login otomatis mengarahkan admin ke console, pelanggan ke dashboard pelanggan, dan agen ke dashboard agen/loket.
- [ ] Role User menyediakan tombol masuk melalui OAuth yang dapat memakai akun Google serta form registrasi/login email dan password sebagai fallback.
- [x] Role Admin hanya membuka dashboard bila session memiliki role `admin`; akses user biasa ke route admin ditolak.
- [x] Akun user menyimpan `accountType` `customer` atau `agent`; admin dapat mengubah tipe akun dari Manajemen User.
- [ ] Session OAuth dan akun lokal memakai cookie HTTP-only yang aman untuk Preview; logout menghapus session dan mengembalikan pengguna ke storefront.

## Katalog dan gambar produk
- [ ] Katalog membaca produk dari database dan tetap menampilkan kategori game, pulsa, paket data, dan voucher.
- [ ] Produk memiliki nama, kategori, provider, nominal, harga jual, harga lama opsional, gambar, label promo, status aktif, dan metadata proses.
- [ ] Logo game dari gambar lampiran pengguna dipakai sebagai aset produk yang relevan; aset disimpan lokal di `client/public/media/`.
- [ ] Search, filter kategori, kartu produk, dan checkout memakai data produk yang sama, bukan array mock terpisah.

## Top up dan order lifecycle
- [ ] User yang sudah login dapat memilih produk, mengisi User ID/nomor tujuan dan Server ID bila relevan, memilih metode pembayaran, lalu membuat order melalui mutation backend.
- [ ] Checkout menyimpan order dengan nomor unik, user, produk, total, biaya layanan, penerima, metode bayar, dan status.
- [ ] Simulator fulfillment menjalankan status persisten `PENDING PAYMENT` → `PROCESSING` → `SUCCESS` tanpa mengklaim payment gateway atau supplier live.
- [ ] Dashboard user menampilkan saldo, order terbaru, histori order aktual, status, dan invoice/order detail dari database.
- [ ] Jika user belum login, checkout mengarahkan ke halaman akses dan melanjutkan setelah login.

## Dashboard admin dan CRUD produk
- [ ] Admin dashboard menampilkan metrik dari database, order terbaru, dan ringkasan supplier/payment sebagai simulator yang diberi label.
- [ ] Halaman Produk admin dapat list, search, create, edit, toggle aktif, dan delete produk dengan validasi role admin di server.
- [ ] Form produk mendukung gambar dari aset lokal, kategori, provider, nominal, harga, label, metadata, dan accent.
- [ ] Halaman Transaksi admin menampilkan order aktual dan memungkinkan update status simulator untuk pengujian operasional.
- [ ] Semua mutation admin menolak user biasa dengan error `FORBIDDEN`.

## Quality dan platform
- [ ] Seluruh route UI dideklarasikan di `public/manus-routes.json`.
- [ ] UI responsive untuk desktop dan mobile dengan gaya light marketplace Gamestone.
- [ ] TypeScript check, test yang relevan, dan production build berhasil.
- [ ] Migration database dijalankan untuk tabel user, product, dan order.
- [ ] Integrasi payment gateway nyata, webhook signature, idempotency, retry supplier, ledger, dan kredensial supplier dicatat sebagai tahap live berikutnya dan tidak dipalsukan sebagai sudah aktif.

## Tahap PPOB dan finance yang sudah tersedia
- [x] Dashboard User menampilkan saldo tersedia, tombol top up saldo, layanan cepat Pulsa/Data, PLN, E-Wallet, Tagihan, informasi operasional simulator, dan lima transaksi terakhir.
- [x] Menu Transaksi menyediakan pembelian prabayar dengan deteksi operator berbasis prefix simulator serta pembayaran pascabayar setelah cek tagihan simulator berhasil.
- [x] Deposit VA, QRIS, Transfer simulator, status deposit, mutasi kredit/debit, dan ledger saldo tersimpan di database.
- [x] Checkout Saldo memakai transaksi database atomic: saldo kurang me-roll back order dan debit; saldo cukup membuat order serta ledger DEBIT.
- [x] Admin dapat mengisi harga modal pada CRUD produk; dashboard menghitung omzet settled, profit kotor dari harga jual dikurangi harga modal, dan rasio sukses/gagal.
- [x] Admin dapat mengelola master produk melalui CRUD database, termasuk slug, kategori, provider, gambar, harga modal, harga jual, promo, metadata, dan status aktif.
- [x] Admin dapat mengelola konten website melalui database: banner hero, alt text, pengumuman, deskripsi katalog, dan catatan provider.
- [x] Admin dapat menghapus user tanpa histori finansial; akun admin, akun sendiri, dan user yang memiliki order/deposit/ledger dilindungi dan diarahkan untuk suspend.
- [x] Lifecycle status order dibatasi oleh state machine server agar transisi tidak sah ditolak.
- [x] Dashboard agen/loket terpisah menyediakan saldo, transaksi PPOB, deposit, mutasi, laporan, profil mode pelanggan, dan area downline berlabel simulator.

## Fitur lanjutan yang masih terbuka
- [ ] Cetak struk PDF/Thermal dan custom harga jual per akun.
- [ ] KYC, PIN transaksi, 2FA, API Key H2H, afiliasi, downline, markup, transfer saldo antar-user, dan klaim komisi.
- [ ] Refund manual dengan ledger reversal, retry durable, audit activity log, dan log respons vendor.
- [ ] Routing/fallback vendor, saldo supplier, laporan laba rugi global, banner/notifikasi, role & permission staf, serta konfigurasi credential provider.
- [ ] Payment gateway dan supplier PPOB live hanya diaktifkan setelah credential resmi, endpoint, webhook signature, dan kontrak provider tersedia.
