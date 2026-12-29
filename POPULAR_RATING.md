# Mengatur Popular dan rating kantor dari Laravel

React membaca dua nilai pada setiap objek kantor. `is_popular` mengatur label hijau. `rating` berisi angka 0–5 atau `null` jika belum ada nilai. Keduanya berdiri sendiri.

| is_popular | rating | Hasil di halaman kantor |
| --- | --- | --- |
| `true` | `4.8` | Popular dan 4.8/5 |
| `false` | `5` | 5/5 tanpa label Popular |
| `true` | `null` | Popular dan Belum ada rating |
| `false` | `null` | Belum ada rating |

Langkah di bawah dijalankan di **proyek Laravel**. Contoh ini memberi admin kendali lewat Filament. Kalau backend sudah menyimpan atau menghitung kedua nilai itu, cukup petakan hasilnya di langkah 3. Lewati penambahan kolom yang sudah ada.

## 1. Simpan data per kantor

Jika kedua kolom belum ada, buat migration dari folder proyek backend.

```sh
php artisan make:migration add_popularity_and_rating_to_office_spaces_table --table=office_spaces
```

Di file baru dalam `database/migrations`, pertahankan import bawaan untuk `Schema` dan `Blueprint`. Isi metode `up` dan `down` sebagai berikut.

```php
public function up(): void
{
    Schema::table('office_spaces', function (Blueprint $table) {
        $table->boolean('is_popular')->default(false);
        $table->decimal('rating', 2, 1)->nullable();
    });
}

public function down(): void
{
    Schema::table('office_spaces', function (Blueprint $table) {
        $table->dropColumn(['is_popular', 'rating']);
    });
}
```

Jalankan `php artisan migrate`. Kantor lama akan memiliki status Popular nonaktif dan rating kosong sampai diisi.

Tambahkan dua entri ini ke dalam array `$fillable` yang sudah ada di `app/Models/OfficeSpace.php`.

```php
'is_popular',
'rating',
```

## 2. Tambahkan pengaturan di Filament

Di `app/Filament/Resources/OfficeSpaces/Schemas/OfficeSpaceForm.php`, sisipkan komponen berikut di dalam `->components([...])` sebelum `Select::make('is_open')`. Form tersebut sudah mengimpor `Select` dan `TextInput`.

```php
Select::make('is_popular')
    ->label('Popular')
    ->options([1 => 'Ya', 0 => 'Tidak'])
    ->default(0)
    ->required(),

TextInput::make('rating')
    ->label('Rating (0–5)')
    ->numeric()
    ->minValue(0)
    ->maxValue(5)
    ->step(0.1)
    ->rules(['nullable', 'decimal:0,1'])
    ->helperText('Contoh 4.8. Kosongkan jika belum ada rating.'),
```

## 3. Kirim nilai melalui API

Di `app/Http/Resources/Api/OfficeSpaceResource.php`, tambahkan dua baris ini ke dalam array yang dikembalikan `toArray()`, misalnya setelah `is_full_booked`.

```php
'is_popular' => (bool) $this->is_popular,
'rating' => $this->rating === null ? null : (float) $this->rating,
```

Jika nama kolom di database berbeda, sesuaikan bagian kanan `=>` saja. Pertahankan `null` saat rating kosong karena `0` akan tampil sebagai 0/5. Resource ini dipakai di daftar kantor, detail kantor, dan daftar kantor dalam kota. Controller booking tidak perlu diubah.

## 4. Cek hasilnya

1. Buka admin Filament, edit dua kantor, lalu simpan status dan rating yang berbeda.
2. Di Postman, gunakan alamat server dan header API yang biasa dipakai. Cek `GET /api/offices` di `data[]`, `GET /api/office/{slug-kantor}` di `data`, dan `GET /api/city/{slug-kota}` di `data.officeSpaces[]`. Gunakan slug dari data yang tersimpan.
3. Pastikan objek kantor yang sama mengandung nilai yang sama di ketiga respons, misalnya `{"is_popular":true,"rating":4.8}`.
4. Muat ulang halaman React. Periksa kartu di beranda dan halaman kota, lalu buka detailnya. Ubah lagi nilai di admin dan muat ulang untuk memastikan tampilannya ikut berubah.
