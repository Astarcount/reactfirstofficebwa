# Check Booking

Buka **My Booking** atau klik **View Booking Details** setelah pemesanan. Keduanya membuka `/check-booking`. Masukkan kode transaksi dan nomor HP pemesan, lalu klik **Check Booking**. Data baru muncul setelah Laravel mengonfirmasi pasangan kode dan nomor tersebut.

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

1. Kirim `POST /api/check-booking` dengan JSON berisi `booking_trx_id` dan `phone_number`. Gunakan data uji milik tim. Cek bahwa kota terletak di dalam objek kantor.
2. Ulangi melalui **My Booking**. Periksa nama kantor, foto, kota, nama pemesan, nomor, kedua tanggal, ID, durasi, dan total rupiah.
3. Ubah nomor HP menjadi nomor lain. Hasil lama harus hilang. Jika pasangan tidak ditemukan, API mengembalikan 404 dan halaman menampilkan pesan.
4. Pada transaksi uji, cek `is_paid = 0` lalu `is_paid = 1`. Klik **Check Booking** lagi setiap kali. Hanya satu status yang tampil, **PENDING** atau **SUCCESS**.
5. Klik **Browse** untuk kembali ke beranda.

Halaman pesan tetap menerapkan kode unik. Check Booking menampilkan `total_amount` yang benar-benar tersimpan. Saat ini Laravel menyimpan harga paket penuh sehingga kedua nominal dapat berbeda.
