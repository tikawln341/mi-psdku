# Sistem E-Commerce Berbasis Microservices (mi-psdku)

Proyek aplikasi e-commerce terdistribusi yang dibangun dengan arsitektur microservices, menggunakan API Gateway sebagai satu-satunya pintu masuk eksternal yang dilengkapi autentikasi JWT, pembatasan laju permintaan (rate limiting), dan isolasi jaringan internal melalui Docker Compose.

## Arsitektur Layanan

Seluruh layanan backend berjalan di dalam jaringan internal Docker tanpa mengekspos port ke publik, sehingga seluruh lalu lintas klien wajib melewati API Gateway pada port 8080.

| Layanan | Direktori | Teknologi | Database | Port Internal | Akses Publik |
| :--- | :--- | :--- | :--- | :--- | :--- |
| API Gateway | gateway | Node.js, Express, http-proxy-middleware | - | 8080 | Terbuka (8080) |
| Frontend UI | ecommerce-ui | React, Vite | - | 5173 | Terbuka (5173) |
| Product Service | product_service | Node.js / Express | MySQL 8.0 | 3000 | Tertutup |
| Cart Service | cart-service | Laravel (PHP) | PostgreSQL 16 | 3001 | Tertutup |
| Review Service | review-service | Python (Flask) | MongoDB 7 | 3002 | Tertutup |
| Order Service | order-service | Laravel (PHP) | MySQL 8.0 | 3003 | Tertutup |

## Fitur Utama

1. API Gateway Terpusat
   - Routing reverse proxy untuk endpoint /products, /carts, /reviews, dan /orders.
   - Endpoint agregasi /catalog yang menggabungkan daftar produk beserta ringkasan rating ulasan dalam satu permintaan.
   - Proteksi brute-force pada endpoint login menggunakan express-rate-limit.

2. Autentikasi dan Otorisasi (JWT)
   - Login pengguna melalui POST /auth/login yang menerbitkan token JWT dan verifikasi sesi melalui GET /auth/me.
   - Validasi token Bearer pada rute terproteksi seperti keranjang belanja (/carts) dan pengiriman ulasan (POST /reviews).
   - Kontrol akses berbasis peran (role-based access control) khusus admin untuk menghapus produk (DELETE /products/:id).

3. Antarmuka Pengguna (React UI)
   - Halaman katalog produk dengan pencarian, filter kategori, dan tampilan rating bintang.
   - Halaman detail produk dengan form ulasan dan tombol hapus produk khusus akun admin.
   - Manajemen sesi otomatis menggunakan AuthContext, penyimpanan token di localStorage, proteksi rute halaman keranjang (RequireAuth), dan penanganan sesi kedaluwarsa (401 Unauthorized).

4. Isolasi Jaringan Docker Compose
   - Seluruh service backend dan database terhubung melalui jaringan internal Docker Compose.
   - Port service backend (3000, 3001, 3002, 3003) tidak diekspos ke host sehingga akses langsung dari luar jaringan ditolak.

## Struktur Direktori

- `cart-service/` : Layanan keranjang belanja (Laravel + PostgreSQL)
- `ecommerce-ui/` : Aplikasi frontend (React + Vite)
- `gateway/` : API Gateway, JWT Auth, Rate Limiter, dan Proxy
- `order-service/` : Layanan pemesanan (Laravel + MySQL)
- `product_service/` : Layanan katalog produk (MySQL)
- `review-service/` : Layanan ulasan dan rating (Flask + MongoDB)
- `docker-compose.yml` : Orkestrasi container dan isolasi jaringan
- `README.md` : Dokumentasi proyek

## Cara Menjalankan Proyek

### 1. Konfigurasi Environment Gateway

Buat file `gateway/.env` sebelum menjalankan container dengan isi berikut:

    PORT=8080
    JWT_SECRET=rahasia_jwt_yang_panjang_dan_aman
    PRODUCT_URL=http://product-service:3000
    CART_URL=http://cart-service:3001
    REVIEW_URL=http://review-service:3002
    ORDER_URL=http://order-service:3003

### 2. Menjalankan Backend dan Gateway dengan Docker Compose

Jalankan perintah berikut pada direktori utama `mi-psdku`:

    docker compose up -d --build

Pastikan seluruh container aktif dengan perintah:

    docker compose ps

### 3. Menjalankan Frontend (ecommerce-ui)

Buka terminal baru, masuk ke direktori `ecommerce-ui`, pastikan file `.env` berisi `VITE_PRODUCT_URL=http://localhost:8080`, lalu jalankan:

    cd ecommerce-ui
    npm install
    npm run dev

Aplikasi dapat diakses melalui browser pada alamat `http://localhost:5173`.

## Akun Pengujian

| Username | Password | Peran | Hak Akses |
| :--- | :--- | :--- | :--- |
| budi | rahasia123 | customer | Melihat produk, mengelola keranjang, menulis review |
| siti | rahasia123 | customer | Melihat produk, mengelola keranjang, menulis review |
| admin | rahasia123 | admin | Semua akses customer ditambah menghapus produk |

## Pengujian Keamanan dan Isolasi

1. Verifikasi port backend tertutup:
   Menjalankan `curl http://localhost:3000/products` menghasilkan koneksi ditolak (Connection refused).
2. Verifikasi akses melalui gateway:
   Menjalankan `curl http://localhost:8080/products` mengembalikan daftar produk dalam format JSON (200 OK).
3. Verifikasi otorisasi JWT:
   Akses ke `http://localhost:8080/carts` tanpa header `Authorization: Bearer <token>` mengembalikan status 401 Unauthorized.