# Mancave Collection Manager 🛋️🎮🎸

Sebuah aplikasi web berbasis client-side premium dan modern untuk mencatat, mengelola, dan memantau koleksi barang-barang berharga di dalam *mancave* Anda (konsol game, neon sign, kursi santai luxury, miniatur kulkas, instrumen musik, dll.). 

Aplikasi ini menggunakan teknologi **HTML, Bootstrap 5, Vanilla CSS, JS, dan JSON** dengan tampilan elegan bertema cerah (light mode) yang dipenuhi animasi interaktif, visual modern premium, dan transisi mulus.

---

## 🔑 Kredensial Login
Untuk mengakses dashboard database, gunakan akun bawaan berikut:
* **Username**: `admin`
* **Password Default**: `bismillah`

*(Anda dapat mengganti password ini kapan saja setelah login melalui menu profil di pojok kanan atas)*

---

## 🌟 Fitur Utama
1. **Keamanan Login**: Menu otentikasi admin yang aman dengan fitur **Ganti Password** yang terintegrasi langsung dengan LocalStorage.
2. **Detail Item Modal**: Klik pada gambar atau judul item koleksi apa saja untuk membuka pop-up detail secara penuh dengan layout informasi yang terorganisir.
3. **Statistik Real-time**: Menampilkan jumlah total koleksi, nilai estimasi seluruh item yang dimiliki (*Owned*), serta pembagian status (*Owned* vs *Wishlist*).
4. **Pencarian & Penyortiran**: Ketikkan kata kunci pencarian (nama, brand, deskripsi) dan sortir koleksi berdasarkan *Terbaru*, *Terlama*, *Harga Tertinggi/Terendah*, atau *Nama A-Z*.
5. **Filter Kategori**: Filter cepat dengan menu horizontal berbasis badge kategori (Gaming, Decor, Music, Furniture, Bar, dll.).
6. **Upload Gambar Custom (Base64)**: Tambahkan item baru dengan foto dari file komputer Anda, yang langsung dikonversi menjadi data Base64 agar tetap tersimpan secara permanen di local storage.
7. **Ekspor & Impor JSON**: Cadangkan seluruh database koleksi Anda ke file JSON eksternal, atau impor data koleksi dari file cadangan Anda kapan saja.

---

## 📁 Struktur Folder Proyek
* **`index.html`**: Halaman utama aplikasi (halaman login, dashboard showroom, form pop-up, detail modal).
* **`css/style.css`**: Modifikasi desain kustom Bootstrap 5 untuk nuansa warna, bayangan premium, efek hover, dan typography.
* **`js/app.js`**: Seluruh logika aplikasi (CRUD, login, otentikasi ganti password, filter kategori, ekspor/impor).
* **`data/items.json`**: Database default barang awal yang dimuat pertama kali ketika browser dijalankan.
* **`assets/images/`**: Aset grafis custom resolusi tinggi yang dihasilkan oleh AI untuk item default.

---

## 🖥️ Cara Menjalankan secara Lokal
Karena aplikasi ini 100% berjalan di sisi client (browser), Anda tidak membutuhkan server lokal khusus:
1. Double-click file `index.html` di komputer Anda untuk membukanya langsung di Google Chrome, Microsoft Edge, Firefox, atau Safari.
2. Masukkan username `admin` dan password `bismillah`.

---

## 🚀 Cara Publikasi ke GitHub Pages
Agar aplikasi ini bisa diakses secara online oleh siapa saja menggunakan link web, ikuti langkah ini di akun GitHub Anda:
1. Buka repositori Anda di GitHub: `https://github.com/atzartech-prog/mancave`.
2. Masuk ke tab **Settings** (Pengaturan) di menu atas.
3. Di sidebar sebelah kiri, buka bagian **Pages** (di bawah sub-menu *Code and automation*).
4. Di bagian **Build and deployment**:
   * Ubah **Source** ke `Deploy from a branch`.
   * Di dropdown **Branch**, pilih **`main`** dan folder `/ (root)`.
   * Klik **Save**.
5. Tunggu 1-2 menit hingga proses deploy selesai. Link website publik Anda akan muncul di bagian atas halaman pengaturan tersebut (biasanya berformat `https://<username>.github.io/mancave/`).
