# API Gateway - Microservices E-Commerce

API Gateway berbasis Express dan http-proxy-middleware untuk menggabungkan pintu masuk layanan microservices (product-service, cart-service, dan review-service).

## Fitur Utama
- Routing Terpusat: Meneruskan endpoint /products, /carts, dan /reviews melalui satu port (8080).
- CORS Handling: Mengatur kebijakan lintas origin secara terpusat di gateway.
- Docker Integration: Terintegrasi dalam docker-compose.yml.
- API Aggregation (/catalog): Menggabungkan daftar produk dan ringkasan rating dalam satu endpoint untuk mengurangi jumlah request dari frontend.

## Daftar Endpoint
- GET /products dan /products/:id -> diteruskan ke product-service (port 3000)
- GET, POST, PUT, DELETE /carts -> diteruskan ke cart-service (port 3001)
- GET, POST /reviews -> diteruskan ke review-service (port 3002)
- GET /catalog -> agregasi daftar produk beserta ringkasan rating

## Cara Menjalankan

### Menjalankan Secara Lokal
1. Masuk ke folder gateway
2. Jalankan perintah berikut:
   npm install
   node index.js

### Menjalankan dengan Docker Compose
1. Masuk ke folder utama proyek (mi-psdku)
2. Jalankan perintah berikut:
   docker compose up -d --build gateway

---
Disusun oleh:
- Nama: Tika Wulandari
- NIM: 2401162006
- Prodi: D3 Sistem Informasi (Semester 5) - Politeknik Negeri Padang