# Check Booking

Buka **My Booking** atau klik **View Booking Details** setelah pemesanan. Keduanya membuka `/check-booking`. Masukkan kode transaksi dan nomor HP pemesan, lalu klik **Check Booking**. Data baru muncul setelah Laravel mengonfirmasi pasangan kode dan nomor tersebut.

## Menyimpan pesanan

React mengirim lima kolom ke `POST /api/booking-transaction`.

| Kolom | Isi |
| --- | --- |
| `name` | Nama pemesan, maksimal 255 karakter |
| `phone_number` | Teks berisi 9–15 digit dengan tanda + opsional. Setelah awalan 0 menjadi 62, maksimal 15 digit. |
| `office_space_id` | ID kantor berupa bilangan bulat |
| `started_at` | Tanggal mulai dalam format YYYY-MM-DD, paling awal hari ini sesuai zona waktu Laravel (UTC) |
| `total_amount` | Grand Total berupa rupiah bulat positif, yaitu harga paket dikurangi kode unik 100–999 |

Kode unik tetap sama ketika pemesan memperbaiki isian. Jika Laravel mengembalikan status 422, formulir tetap terbuka dan pesan validasi muncul pada bagian terkait.

Di `BookingTransactionController::store()`, pastikan Laravel memvalidasi selisih antara harga kantor dan `total_amount` lalu menyimpan `$totalAmount`. Versi lama yang menyimpan `$office->price` menghasilkan selisih dengan Grand Total. Jika respons menunjukkan selisih, halaman sukses menampilkan peringatan. Check Booking selalu menampilkan nominal yang tersimpan.

Status `whatsapp_status` menjelaskan proses pengiriman notifikasi. Jika pengiriman gagal, pesanan dengan ID transaksi tetap tersimpan. Status pembayaran tetap mengikuti `is_paid`.

## Integrasi Laravel

Di `app/Http/Controllers/Api/BookingTransactionController.php`, method `booking_details()` sudah memvalidasi kedua kolom dan mencari transaksi. Agar nama kota ikut dalam satu respons, ganti `BookingTransaction::with('officeSpace')` menjadi `BookingTransaction::with('officeSpace.city')`. Pertahankan filter kode, normalisasi nomor HP dan `firstOrFail()`.

```php
$booking = BookingTransaction::with('officeSpace.city')
    ->where('booking_trx_id', $data['booking_trx_id'])
    ->whereIn('phone_number', $numbers)
    ->firstOrFail();

return response()->json(['data' => $booking]);
```

Respons ini memuat `data.office_space.city.name`. Untuk format `data.office.city.name` seperti di tutorial, proyek Laravel juga sudah punya `App\Http\Resources\Api\ViewBookingResource`. Jika tim memilih format itu, ganti baris `return` di atas dengan `return new \App\Http\Resources\Api\ViewBookingResource($booking);`. Cek apakah aplikasi lain masih membutuhkan nama kolom lama sebelum mengubah format.

React menerima `office_space`, `office` dan `officeSpace`. Jika kota belum disertakan, React memakai `GET /api/office/{slug}` saat slug tersedia. Jika pencarian kota gagal, kartu tetap menampilkan alamat atau tanda pisah.

## Konfigurasi di laptop frontend

Jika Laravel masih berjalan di `http://192.168.1.14:8000` dan tidak meminta API key, langsung jalankan `npm.cmd run dev`. Jika alamat berubah atau Laravel memakai `API_KEY_REQUIRED=true`, salin `.env.example` ke `.env.local` di samping `package.json`. Sesuaikan file yang sudah ada jika sebelumnya pernah membuatnya.

- Isi `OFFICE_BACKEND_URL` dengan alamat Laravel tanpa akhiran `/api` atau `/storage`.
- Isi `OFFICE_API_KEY` hanya jika diwajibkan. Gunakan kredensial pengembangan dari tim backend. Jangan menaruh key di variabel berawalan `VITE_` atau mengunggah file lokal.
- Jalankan ulang Vite setelah mengubah konfigurasi. Jika ada key, server Vite menambahkan header `X-API-Key` pada permintaan API aplikasi. Foto tetap diambil dari storage Laravel.

Untuk hosting statis dengan key, siapkan proxy di server hosting yang meneruskan endpoint aplikasi di `/api` ke Laravel dan menambahkan header tersebut. Folder `dist` tidak menjalankan proxy Vite. Gunakan HTTPS untuk layanan yang membawa kredensial dan data pemesan.

## Uji dengan data pengembangan

Jalankan `node --experimental-strip-types --test tests/booking.test.mjs` dengan Node.js 24 untuk menguji validasi dan perhitungan tanpa mengirim transaksi.

Untuk uji integrasi, gunakan transaksi uji yang sudah tersimpan dan catat Grand Total saat pemesanan.

1. Kirim `POST /api/check-booking` dengan JSON berisi `booking_trx_id` dan `phone_number`. Gunakan data uji milik tim. Cek bahwa kota terletak di dalam objek kantor.
2. Ulangi melalui **My Booking**. Periksa nama kantor, foto, kota, nama pemesan, nomor, kedua tanggal, ID, durasi, dan kesamaan total rupiah dengan Grand Total.
3. Ubah nomor HP menjadi nomor lain. Hasil lama harus hilang. Jika pasangan tidak ditemukan, API mengembalikan 404 dan halaman menampilkan pesan.
4. Pada transaksi uji, cek `is_paid = 0` lalu `is_paid = 1`. Klik **Check Booking** lagi setiap kali. Hanya satu status yang tampil, **PENDING** atau **SUCCESS**.
5. Klik **Browse** untuk kembali ke beranda.
