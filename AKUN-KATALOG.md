# FirstOffice | Akun dan pengelolaan katalog

Cabang `feature/auth-crud-firstoffice` berasal dari frontend [f75329a](https://github.com/Astarcount/reactfirstofficebwa/commit/f75329a81dfe9b47fb72f8446000c6ebe2abadc9). Acuan integrasi adalah [rute Laravel fc20cd9](https://github.com/SaifilMubarok/projekbeckend/blob/fc20cd93b4c5ea0f33342d351fcde8090e0d07dc/routes/api.php) dan [panduan backend](https://github.com/SaifilMubarok/projekbeckend/blob/fc20cd93b4c5ea0f33342d351fcde8090e0d07dc/docs/UAS.md).

Sebelumnya React menyediakan katalog, detail per kota dan kantor, pemesanan, serta cek booking. Halaman tersebut tetap terbuka bagi pengunjung. Akun dan katalog admin memiliki alamat sendiri agar semua tombol dan posisi navbar tetap seperti semula. Panel Filament tetap berada di server Laravel.

## Mencoba di Windows tanpa mengganggu pekerjaan lokal

Di terminal PowerShell VS Code, mulai dari folder frontend lama. Perintah ini mengambil cabang untuk ditinjau di folder saudara yang baru. Jika nama folder sudah dipakai, pilih nama folder kosong lain.

```powershell
git status --short
git fetch origin feature/auth-crud-firstoffice
git worktree add --detach ..\firstoffice-review FETCH_HEAD
Set-Location ..\firstoffice-review
npm.cmd ci
Copy-Item .env.example .env.local
code .
```

Gunakan Node.js 24 untuk menjalankan perintah di bawah. Atur `OFFICE_BACKEND_URL` di `.env.local` sesuai alamat Laravel yang dapat diakses dari laptop ini, misalnya `http://projekbeckend.test` pada Laragon lokal. Jangan tambahkan akhiran `/api`. Jika memakai dua laptop, pakai alamat server yang bisa diakses dari laptop frontend. Untuk pemakaian di luar mesin lokal gunakan HTTPS.

Biarkan `OFFICE_API_KEY` kosong apabila pemeriksaan kunci dimatikan. Bila diperlukan, isi secara lokal dan mulai ulang Vite. Jangan membagikan berkas tersebut. Vite meneruskan kunci hanya untuk permintaan katalog dan booking. Untuk hosting statis dengan kunci aktif, siapkan reverse proxy tepercaya untuk `/api` dengan aturan yang sama. Jika menggunakan koneksi langsung, Laravel perlu mengizinkan origin frontend dan header Authorization.

```powershell
npm.cmd run dev
```

Gunakan alamat yang dicetak Vite, biasanya `http://localhost:5173`. Worktree di atas untuk mencoba versi PR. Folder aslinya tetap berada di branch dan kondisi awal.

## Cara masuk dan membandingkan akses

| Halaman React | Cara memeriksa |
|---|---|
| `/register` | Masukkan nama, email, kata sandi minimal 8 karakter dan konfirmasi. Akun baru diberi role customer oleh server. Sesudah mendaftar, masuk di halaman login. |
| `/login` | Coba kata sandi salah, kemudian akun uji yang valid. Customer menuju profil dan admin menuju dashboard. |
| `/profile` | Periksa nama, email dan akses. Muat ulang tab. Pilih Keluar lalu buka lagi halaman privat. |
| `/dashboard` | Tamu diarahkan ke login. Customer melihat penolakan akses. Admin memilih Kota atau Kantor. |
| `/dashboard/cities` | Cari dan lihat detail kota. Pada database uji, tambahkan kota beserta foto lalu ubah namanya. |
| `/dashboard/offices` | Pilih kota uji, buat kantor, periksa detail, edit harga, foto, status dan rating. Cek hasilnya di beranda. Batalkan penghapusan sekali, lalu hapus kantor uji sebelum menghapus kota uji. |

Gunakan akun admin lama yang **sudah diberi role admin di Laravel**. Migrasi role pada backend menetapkan customer sebagai nilai awal. Bila akun admin lama masuk sebagai customer, pengelola backend perlu memeriksa migrasi dan menjalankan `php artisan firstoffice:admin` di folder Laravel untuk akun yang sah sesuai panduan backend. Login ulang di React. Sesi Filament dan token API terpisah.

React menyimpan token Sanctum dan waktu kedaluwarsa dalam `sessionStorage` per tab agar sesi bertahan saat reload. Kata sandi dan role tidak disimpan. Token bisa dibaca JavaScript pada origin yang sama. Jangan memasang skrip yang tidak tepercaya. Masa token mengikuti `expires_at` dari server, saat ini delapan jam. Setiap pembukaan halaman privat memuat profil melalui API. Laravel tetap memeriksa token dan hak admin saat menulis data.

## Permintaan ke Laravel

| Alur | Metode dan path | Keterangan |
|---|---|---|
| Akun | POST `/api/register`, POST `/api/login` | Registrasi tanpa role. Login menghasilkan token Bearer. |
| Profil | GET `/api/user`, POST `/api/logout` | Profil berupa objek langsung. Logout mencabut token saat ini. |
| Kota | GET dan POST `/api/cities`, GET, PATCH dan DELETE `/api/cities/{id}` | Foto menggunakan field `photo`. |
| Kantor | GET dan POST `/api/offices`, GET, PATCH dan DELETE `/api/offices/{id}` | Kota dari `city_id`, foto utama dari `thumbnail`. Rating boleh kosong. |
| Katalog lama | GET `/api/city/{slug}`, GET `/api/office/{slug}` | Tautan lama tetap memakai slug. |
| Booking tamu | POST `/api/booking-transaction`, POST `/api/check-booking` | Alur dan perhitungan lama dipertahankan. |

Unggah JPG, PNG atau WebP maksimal 5 MiB. Edit dengan file memakai POST multipart ke URL detail dan `_method=PATCH`. Tanpa unggahan, React mengirim PATCH JSON tanpa menimpa foto. Laravel dapat menolak penghapusan kota yang masih digunakan atau kantor dengan riwayat booking. Daftar dimuat kembali setelah operasi berhasil.

Semua endpoint akun, kota dan kantor yang diminta tersedia di revisi backend acuan. API kantor menerima foto utama. Galeri tambahan dan fasilitas masih dikelola di Filament. Harga di controller booking pada GitHub menggunakan harga penuh, sedangkan formulir React memakai kode unik. Cocokkan dengan controller Laragon sebelum transfer. Jangan mengulang transaksi untuk memperbaiki nominal.

## Perubahan, pengujian dan dokumentasi UAS

- Diubah di `src/App.tsx` dan `vite.config.ts` untuk rute baru dan pembatasan proxy.
- Ditambah di `src/account/` berupa `AuthPage.tsx`, `PrivateArea.tsx`, `Common.tsx`, `Catalog.tsx`, `CatalogForm.tsx`, `catalogData.ts`, `errors.ts`, `session.ts` dan `account.css`.
- Pengujian baru ada di `tests/catalog.test.mjs` dan `tests/session.test.mjs`. Panduan ini tersimpan dalam `AKUN-KATALOG.md`.

```powershell
npm.cmd run build
npm.cmd run lint
node --test tests/booking.test.mjs tests/office-rating.test.mjs tests/catalog.test.mjs tests/session.test.mjs
```

Build TypeScript dan Vite serta ESLint berhasil. Ada peringatan ukuran bundel utama di atas 500 kB yang juga muncul sebelum revisi. Seluruh 16 pengujian Node lulus, terdiri dari 7 pengujian lama dan 9 pengujian tambahan.

Di Chromium dengan **API simulasi lokal**, proses masuk, daftar, keluar, pemulihan sesi, pembatasan akses, pencarian, CRUD, foto, kegagalan validasi, dan penanganan sesi kedaluwarsa diperiksa terpisah dari Excel. Perbandingan 21 tangkapan layar pada lebar 1366, 390 dan 320 piksel memberi hasil identik untuk beranda, kota, detail kantor, formulir booking, konfirmasi, cek booking dan hasil pencarian pesanan. Simulasi tidak menghubungi MySQL, Filament maupun WhatsApp asli.

Untuk demonstrasi, gunakan database uji terpisah dengan konfigurasi pengiriman pesan dinonaktifkan. Dokumentasikan hal berikut setelah pengujian nyata.

- **BAB III** — tunjukkan registrasi, login, akses profil, validasi role, serta contoh pertukaran data saat admin mengubah kantor.
- **BAB IV** — rekam layar akun customer yang ditolak, akses admin, daftar dan form kota/kantor, hasil tambah dan edit di katalog, konfirmasi hapus, validasi 422, serta respons Postman 201, 200, 401 dan 403. Samarkan identitas, token dan kunci. Pisahkan hasil baru dari Excel lama yang tetap memuat 28 PASS dan 2 FAIL. TC-04 dan TC-14 memerlukan bukti uji ulang tersendiri.
- **BAB V** — perbarui kesimpulan mengenai autentikasi dan CRUD sesuai hasil demo. Cantumkan perbedaan nominal bila masih ditemukan dan hindari menyatakan sinkronisasi dengan Filament sebelum kedua sisi diperiksa.
